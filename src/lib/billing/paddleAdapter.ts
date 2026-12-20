import crypto from "node:crypto";
import type { SubscriptionStatus } from "@/lib/db/schema";
import type { NormalizedWebhookEvent } from "./webhookProcessor";

interface PaddleWebhookPayload {
  event_id?: string;
  event_type?: string;
  occurred_at?: string;
  data?: {
    id?: string;
    status?: string;
    customer_id?: string;
    subscription_id?: string;
    custom_data?: {
      user_id?: string;
      user_email?: string;
    } | null;
    current_billing_period?: {
      starts_at?: string;
      ends_at?: string;
    } | null;
    billing_period?: {
      starts_at?: string;
      ends_at?: string;
    } | null;
    scheduled_change?: {
      action?: string;
      effective_at?: string;
    } | null;
  };
}

/**
 * Verifies Paddle Billing v2 `Paddle-Signature` header (`ts=...;h1=...`)
 * Signed payload format: `${ts}:${rawBody}` with HMAC-SHA256.
 */
export function verifyPaddleSignature(
  rawBody: string,
  secret: string,
  signatureHeader: string | null | undefined
): boolean {
  if (!secret || !signatureHeader) return false;

  let ts = "";
  const h1Values: string[] = [];

  for (const part of signatureHeader.split(";")) {
    const [k, v] = part.split("=").map((s) => s.trim());
    if (k === "ts" && v) ts = v;
    if (k === "h1" && v && /^[0-9a-fA-F]+$/.test(v)) h1Values.push(v);
  }

  if (!ts || h1Values.length === 0) return false;

  const signedPayload = `${ts}:${rawBody}`;
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");

  return h1Values.some((h1) => {
    const receivedBuf = Buffer.from(h1, "hex");
    return (
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf)
    );
  });
}

function mapPaddleStatus(
  eventType: string,
  rawStatus?: string
): SubscriptionStatus {
  const s = (rawStatus ?? "").toLowerCase();
  if (s === "canceled" || eventType === "subscription.canceled") {
    return "canceled";
  }
  if (
    s === "past_due" ||
    s === "paused" ||
    eventType === "subscription.past_due"
  ) {
    return "past_due";
  }
  if (s === "trialing") return "trialing";
  return "active";
}

export function parsePaddleWebhook(rawBody: string): NormalizedWebhookEvent {
  const payload = JSON.parse(rawBody) as PaddleWebhookPayload;
  const eventType = payload.event_type ?? "subscription.updated";
  const data = payload.data ?? {};
  const eventKey =
    payload.event_id || `${eventType}_${data.id ?? ""}_${payload.occurred_at ?? ""}`;

  if (!eventKey || eventKey === "__") {
    throw new Error("Webhook de Paddle sin event_id válido.");
  }

  const status = mapPaddleStatus(eventType, data.status);
  const period = data.current_billing_period ?? data.billing_period ?? null;
  const periodStart = period?.starts_at ? new Date(period.starts_at) : undefined;
  const periodEnd = period?.ends_at
    ? new Date(period.ends_at)
    : data.scheduled_change?.effective_at
      ? new Date(data.scheduled_change.effective_at)
      : undefined;

  const scheduledCancel =
    data.scheduled_change?.action === "cancel" || status === "canceled";

  return {
    eventId: `paddle:${eventKey}`,
    provider: "paddle",
    eventType,
    rawPayload: rawBody,
    userId: data.custom_data?.user_id ?? null,
    userEmail: data.custom_data?.user_email ?? null,
    planId: "pro_15h",
    status,
    externalSubscriptionId: data.subscription_id ?? data.id ?? null,
    externalCustomerId: data.customer_id ?? null,
    currentPeriodStart: periodStart,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: scheduledCancel,
  };
}

export function getPaddleApiBaseUrl(): string {
  return process.env.PADDLE_ENV?.trim().toLowerCase() === "sandbox"
    ? "https://sandbox-api.paddle.com"
    : "https://api.paddle.com";
}
