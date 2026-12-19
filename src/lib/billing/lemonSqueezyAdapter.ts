import type { PlanId, SubscriptionStatus } from "@/lib/db/schema";
import type { NormalizedWebhookEvent } from "./webhookProcessor";

interface LemonSqueezyPayload {
  meta?: {
    event_name?: string;
    webhook_id?: string;
    custom_data?: {
      user_id?: string;
    };
  };
  data?: {
    id?: string | number;
    attributes?: {
      customer_id?: string | number;
      user_email?: string;
      status?: string;
      renews_at?: string | null;
      ends_at?: string | null;
      updated_at?: string | null;
      created_at?: string | null;
      cancelled?: boolean;
    };
  };
}

function mapLemonSqueezyStatus(
  eventName: string,
  rawStatus?: string
): SubscriptionStatus {
  const s = (rawStatus ?? eventName).toLowerCase();
  if (s === "cancelled" || s === "expired" || eventName.includes("expired")) {
    return "canceled";
  }
  if (s === "past_due" || s === "unpaid" || eventName.includes("failed")) {
    return "past_due";
  }
  if (s === "on_trial") return "trialing";
  return "active";
}

export function parseLemonSqueezyWebhook(
  rawBody: string
): NormalizedWebhookEvent {
  const payload = JSON.parse(rawBody) as LemonSqueezyPayload;
  const eventName = payload.meta?.event_name ?? "subscription_updated";
  const attrs = payload.data?.attributes ?? {};
  const dataId = payload.data?.id !== undefined ? String(payload.data.id) : "";

  const eventKey =
    payload.meta?.webhook_id ||
    (dataId ? `${eventName}_${dataId}_${attrs.updated_at ?? ""}` : "");

  if (!eventKey) {
    throw new Error("Webhook de Lemon Squeezy sin identificador de evento.");
  }

  const status = mapLemonSqueezyStatus(eventName, attrs.status);
  const planId: PlanId = status === "canceled" ? "trial" : "pro_15h";

  const periodEnd = attrs.renews_at
    ? new Date(attrs.renews_at)
    : attrs.ends_at
      ? new Date(attrs.ends_at)
      : undefined;

  return {
    eventId: `lemonsqueezy:${eventKey}`,
    provider: "lemonsqueezy",
    eventType: eventName,
    rawPayload: rawBody,
    userId: payload.meta?.custom_data?.user_id ?? null,
    userEmail: attrs.user_email ?? null,
    planId,
    status,
    externalSubscriptionId: dataId || null,
    externalCustomerId:
      attrs.customer_id !== undefined ? String(attrs.customer_id) : null,
    currentPeriodStart: attrs.created_at ? new Date(attrs.created_at) : undefined,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: Boolean(attrs.cancelled),
  };
}
