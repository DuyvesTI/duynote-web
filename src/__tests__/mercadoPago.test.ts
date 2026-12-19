import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  parseMercadoPagoWebhook,
  verifyMercadoPagoSignature,
} from "@/lib/billing/mercadoPagoAdapter";

describe("mercadoPagoAdapter", () => {
  it("verifies valid x-signature HMAC-SHA256 header", () => {
    const secret = "mp_test_secret_123";
    const dataId = "sub_987654";
    const requestId = "req-abc-001";
    const ts = "1734600000";
    const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
    const v1 = crypto
      .createHmac("sha256", secret)
      .update(manifest, "utf8")
      .digest("hex");

    expect(
      verifyMercadoPagoSignature({
        signatureHeader: `ts=${ts},v1=${v1}`,
        requestIdHeader: requestId,
        dataId,
        secret,
      })
    ).toBe(true);

    expect(
      verifyMercadoPagoSignature({
        signatureHeader: `ts=${ts},v1=${"0".repeat(64)}`,
        requestIdHeader: requestId,
        dataId,
        secret,
      })
    ).toBe(false);
  });

  it("parses authorized and cancelled preapproval webhooks cleanly", () => {
    const raw = JSON.stringify({
      id: 555,
      type: "subscription_preapproval",
      action: "updated",
      data: { id: "pre_123" },
    });

    const authorized = parseMercadoPagoWebhook(raw, {
      id: "pre_123",
      status: "authorized",
      external_reference: "user-uuid-1",
      payer_email: "cliente@duynote.cl",
      payer_id: 99,
      next_payment_date: "2027-01-20T00:00:00.000Z",
    });

    expect(authorized.provider).toBe("mercadopago");
    expect(authorized.status).toBe("active");
    expect(authorized.userId).toBe("user-uuid-1");
    expect(authorized.planId).toBe("pro_15h");
    expect(authorized.cancelAtPeriodEnd).toBe(false);

    const cancelled = parseMercadoPagoWebhook(raw, {
      id: "pre_123",
      status: "cancelled",
      external_reference: "user-uuid-1",
      next_payment_date: "2027-01-20T00:00:00.000Z",
    });

    expect(cancelled.status).toBe("canceled");
    expect(cancelled.cancelAtPeriodEnd).toBe(true);
  });
});
