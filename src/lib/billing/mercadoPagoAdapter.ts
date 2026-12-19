import crypto from "node:crypto";
import type { SubscriptionStatus } from "@/lib/db/schema";
import type { NormalizedWebhookEvent } from "./webhookProcessor";

export interface MercadoPagoPreapproval {
  id?: string;
  status?: string;
  external_reference?: string;
  payer_email?: string;
  payer_id?: string | number;
  date_created?: string;
  next_payment_date?: string;
}

/**
 * Verifies Mercado Pago's `x-signature` HMAC-SHA256 header:
 * Manifest template: `id:<dataId>;request-id:<requestId>;ts:<ts>;`
 */
export function verifyMercadoPagoSignature(input: {
  signatureHeader: string | null | undefined;
  requestIdHeader: string | null | undefined;
  dataId: string | null | undefined;
  secret: string;
}): boolean {
  if (!input.secret || !input.signatureHeader || !input.dataId) {
    return false;
  }

  let ts = "";
  let v1 = "";
  for (const part of input.signatureHeader.split(",")) {
    const [k, v] = part.split("=").map((s) => s.trim());
    if (k === "ts" && v) ts = v;
    if (k === "v1" && v) v1 = v;
  }
  if (!ts || !v1 || !/^[0-9a-fA-F]+$/.test(v1)) {
    return false;
  }

  const manifest = `id:${input.dataId};request-id:${input.requestIdHeader ?? ""};ts:${ts};`;
  const expectedHex = crypto
    .createHmac("sha256", input.secret)
    .update(manifest, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const receivedBuf = Buffer.from(v1, "hex");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

function mapMercadoPagoStatus(rawStatus: string | undefined): SubscriptionStatus {
  const s = (rawStatus ?? "").toLowerCase();
  if (s === "authorized" || s === "active") return "active";
  if (s === "paused" || s === "pending") return "past_due";
  if (s === "cancelled" || s === "canceled") return "canceled";
  return "past_due";
}

export function parseMercadoPagoWebhook(
  rawBody: string,
  preapproval?: MercadoPagoPreapproval | null
): NormalizedWebhookEvent {
  const json = JSON.parse(rawBody) as {
    id?: string | number;
    type?: string;
    action?: string;
    data?: { id?: string | number };
  };

  const dataId = String(preapproval?.id ?? json.data?.id ?? json.id ?? "");
  const eventType = json.action ?? json.type ?? "subscription_preapproval.updated";
  const eventId = `mp_${String(json.id ?? dataId)}_${eventType}_${preapproval?.status ?? "unknown"}`;

  const status = mapMercadoPagoStatus(preapproval?.status);
  const now = new Date();
  const nextPayment = preapproval?.next_payment_date
    ? new Date(preapproval.next_payment_date)
    : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  return {
    eventId,
    provider: "mercadopago",
    eventType,
    rawPayload: rawBody,
    userId: preapproval?.external_reference ?? null,
    userEmail: preapproval?.payer_email ?? null,
    planId: "pro_15h",
    status,
    externalSubscriptionId: dataId || null,
    externalCustomerId: preapproval?.payer_id
      ? String(preapproval.payer_id)
      : null,
    currentPeriodStart: now,
    currentPeriodEnd: Number.isNaN(nextPayment.getTime())
      ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      : nextPayment,
    cancelAtPeriodEnd: status === "canceled",
  };
}
