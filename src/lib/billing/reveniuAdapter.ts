import type { PlanId, SubscriptionStatus } from "@/lib/db/schema";
import type { NormalizedWebhookEvent } from "./webhookProcessor";

interface ReveniuWebhookPayload {
  event_id?: string;
  id?: string | number;
  event?: string;
  type?: string;
  data?: {
    subscription_id?: string | number;
    customer_id?: string | number;
    email?: string;
    external_id?: string;
    status?: string;
    plan_id?: string;
    current_period_start?: string;
    current_period_end?: string;
    cancel_at_period_end?: boolean;
  };
}

function mapReveniuStatus(
  eventType: string,
  rawStatus?: string
): SubscriptionStatus {
  const s = (rawStatus ?? eventType).toLowerCase();
  if (s.includes("cancel") || s.includes("deactiv")) return "canceled";
  if (s.includes("fail") || s.includes("past_due") || s.includes("reject")) {
    return "past_due";
  }
  if (s.includes("trial")) return "trialing";
  return "active";
}

export function parseReveniuWebhook(
  rawBody: string
): NormalizedWebhookEvent {
  const payload = JSON.parse(rawBody) as ReveniuWebhookPayload;
  const eventType = payload.event ?? payload.type ?? "subscription.updated";
  const data = payload.data ?? {};
  const rawEventId =
    payload.event_id ??
    (payload.id !== undefined ? `reveniu_${payload.id}_${eventType}` : "");

  if (!rawEventId) {
    throw new Error("Webhook de Reveniu sin event_id ni id.");
  }

  const status = mapReveniuStatus(eventType, data.status);
  const planId: PlanId =
    status === "canceled"
      ? "trial"
      : data.plan_id === "trial"
        ? "trial"
        : "pro_15h";

  return {
    eventId: `reveniu:${rawEventId}`,
    provider: "reveniu",
    eventType,
    rawPayload: rawBody,
    userId: data.external_id ?? null,
    userEmail: data.email ?? null,
    planId,
    status,
    externalSubscriptionId:
      data.subscription_id !== undefined ? String(data.subscription_id) : null,
    externalCustomerId:
      data.customer_id !== undefined ? String(data.customer_id) : null,
    currentPeriodStart: data.current_period_start
      ? new Date(data.current_period_start)
      : undefined,
    currentPeriodEnd: data.current_period_end
      ? new Date(data.current_period_end)
      : undefined,
    cancelAtPeriodEnd: Boolean(data.cancel_at_period_end),
  };
}
