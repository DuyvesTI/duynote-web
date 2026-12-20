import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  parsePaddleWebhook,
  verifyPaddleSignature,
} from "@/lib/billing/paddleAdapter";

describe("paddleAdapter", () => {
  it("verifies Paddle-Signature ts;h1 HMAC-SHA256 header accurately", () => {
    const secret = "pdl_ntfset_test_secret_123";
    const ts = "1734650000";
    const rawBody = JSON.stringify({
      event_id: "evt_01hxyz",
      event_type: "subscription.activated",
    });

    const h1 = crypto
      .createHmac("sha256", secret)
      .update(`${ts}:${rawBody}`, "utf8")
      .digest("hex");

    expect(
      verifyPaddleSignature(rawBody, secret, `ts=${ts};h1=${h1}`)
    ).toBe(true);

    expect(
      verifyPaddleSignature(rawBody, secret, `ts=${ts};h1=${"a".repeat(64)}`)
    ).toBe(false);
  });

  it("parses active and scheduled-cancel subscription events", () => {
    const activeRaw = JSON.stringify({
      event_id: "evt_active_1",
      event_type: "subscription.activated",
      data: {
        id: "sub_01abc",
        status: "active",
        customer_id: "ctm_01abc",
        custom_data: {
          user_id: "user-uuid-paddle",
          user_email: "global@duynote.com",
        },
        current_billing_period: {
          starts_at: "2026-12-19T00:00:00Z",
          ends_at: "2027-01-19T00:00:00Z",
        },
      },
    });

    const parsedActive = parsePaddleWebhook(activeRaw);
    expect(parsedActive.provider).toBe("paddle");
    expect(parsedActive.status).toBe("active");
    expect(parsedActive.userId).toBe("user-uuid-paddle");
    expect(parsedActive.externalCustomerId).toBe("ctm_01abc");
    expect(parsedActive.cancelAtPeriodEnd).toBe(false);

    const cancelScheduledRaw = JSON.stringify({
      event_id: "evt_cancel_1",
      event_type: "subscription.updated",
      data: {
        id: "sub_01abc",
        status: "active",
        customer_id: "ctm_01abc",
        custom_data: { user_id: "user-uuid-paddle" },
        scheduled_change: {
          action: "cancel",
          effective_at: "2027-01-19T00:00:00Z",
        },
      },
    });

    const parsedCancel = parsePaddleWebhook(cancelScheduledRaw);
    expect(parsedCancel.status).toBe("active");
    expect(parsedCancel.cancelAtPeriodEnd).toBe(true);
  });
});
