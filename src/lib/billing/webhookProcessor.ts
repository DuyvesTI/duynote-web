import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import {
  getDb,
  subscriptions,
  users,
  webhookEvents,
  type BillingProvider,
  type PlanId,
  type SubscriptionStatus,
} from "@/lib/db/client";
import { getPlanQuotaSeconds } from "./plans";

export interface NormalizedWebhookEvent {
  eventId: string;
  provider: Extract<
    BillingProvider,
    "mercadopago" | "paddle" | "reveniu" | "lemonsqueezy"
  >;
  eventType: string;
  rawPayload: string;
  userId?: string | null;
  userEmail?: string | null;
  planId: PlanId;
  status: SubscriptionStatus;
  externalSubscriptionId?: string | null;
  externalCustomerId?: string | null;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd?: boolean;
}

export interface WebhookProcessResult {
  processed: boolean;
  duplicate: boolean;
  userMatched: boolean;
  eventId: string;
}

/**
 * Verifies an HMAC-SHA256 hex signature using constant-time comparison.
 */
export function verifyHmacSha256Signature(
  rawBody: string,
  secret: string,
  receivedSignature: string | null | undefined
): boolean {
  if (!secret || !receivedSignature) return false;
  const cleaned = receivedSignature.trim().replace(/^sha256=/i, "");
  if (!/^[0-9a-fA-F]+$/.test(cleaned)) return false;

  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const receivedBuf = Buffer.from(cleaned, "hex");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Strictly idempotent webhook processor:
 * 1. Inserts event_id into webhook_events with ON CONFLICT DO NOTHING.
 * 2. If already present, returns { processed: false, duplicate: true } immediately.
 * 3. Otherwise resolves the user and updates their subscription + monthly quota.
 */
export async function processBillingWebhookEvent(
  event: NormalizedWebhookEvent
): Promise<WebhookProcessResult> {
  const db = await getDb();

  const inserted = await db
    .insert(webhookEvents)
    .values({
      eventId: event.eventId,
      provider: event.provider,
      eventType: event.eventType,
      payloadJson: event.rawPayload,
      processedAt: new Date(),
    })
    .onConflictDoNothing({ target: webhookEvents.eventId })
    .returning({ eventId: webhookEvents.eventId });

  if (inserted.length === 0) {
    return {
      processed: false,
      duplicate: true,
      userMatched: false,
      eventId: event.eventId,
    };
  }

  let matchedUserId: string | null = null;
  if (event.userId) {
    const [byId] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, event.userId))
      .limit(1);
    if (byId) matchedUserId = byId.id;
  }

  if (!matchedUserId && event.userEmail) {
    const [byEmail] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, event.userEmail.trim().toLowerCase()))
      .limit(1);
    if (byEmail) matchedUserId = byEmail.id;
  }

  if (!matchedUserId) {
    return {
      processed: true,
      duplicate: false,
      userMatched: false,
      eventId: event.eventId,
    };
  }

  const [existingSub] = await db
    .select({
      id: subscriptions.id,
      planId: subscriptions.planId,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
    })
    .from(subscriptions)
    .where(eq(subscriptions.userId, matchedUserId))
    .limit(1);

  const now = new Date();
  const periodStart = event.currentPeriodStart ?? now;
  const periodEnd =
    event.currentPeriodEnd ??
    (existingSub?.currentPeriodEnd && existingSub.currentPeriodEnd > now
      ? existingSub.currentPeriodEnd
      : new Date(periodStart.getTime() + 30 * 24 * 60 * 60 * 1000));

  const isScheduledCancel =
    (event.status === "canceled" || Boolean(event.cancelAtPeriodEnd)) &&
    periodEnd > now &&
    (event.planId === "pro_15h" || existingSub?.planId === "pro_15h");

  const effectivePlanId: PlanId = isScheduledCancel
    ? "pro_15h"
    : event.status === "canceled"
      ? "trial"
      : event.planId;
  const effectiveStatus: SubscriptionStatus = isScheduledCancel
    ? "active"
    : event.status === "canceled"
      ? "trialing"
      : event.status;
  const effectiveCancelAtPeriodEnd = isScheduledCancel
    ? true
    : Boolean(event.cancelAtPeriodEnd);
  const quotaSeconds = getPlanQuotaSeconds(effectivePlanId);

  if (existingSub) {
    await db
      .update(subscriptions)
      .set({
        planId: effectivePlanId,
        status: effectiveStatus,
        provider: event.provider,
        externalSubscriptionId: event.externalSubscriptionId ?? null,
        externalCustomerId: event.externalCustomerId ?? null,
        monthlyQuotaSeconds: quotaSeconds,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: effectiveCancelAtPeriodEnd,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, existingSub.id));
  } else {
    await db.insert(subscriptions).values({
      id: crypto.randomUUID(),
      userId: matchedUserId,
      planId: effectivePlanId,
      status: effectiveStatus,
      provider: event.provider,
      externalSubscriptionId: event.externalSubscriptionId ?? null,
      externalCustomerId: event.externalCustomerId ?? null,
      monthlyQuotaSeconds: quotaSeconds,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: effectiveCancelAtPeriodEnd,
      updatedAt: now,
    });
  }

  return {
    processed: true,
    duplicate: false,
    userMatched: true,
    eventId: event.eventId,
  };
}
