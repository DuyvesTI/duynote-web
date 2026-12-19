import crypto from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { verifyHmacSha256Signature } from "@/lib/billing/webhookProcessor";
import { POST as reveniuPost } from "@/app/api/webhooks/reveniu/route";
import { POST as lemonPost } from "@/app/api/webhooks/lemonsqueezy/route";
import { getDb, subscriptions, users } from "@/lib/db/client";

function sign(body: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(body, "utf8").digest("hex");
}

describe("Billing Webhooks: HMAC verification & idempotency", () => {
  const testUserId = "user-webhook-test-1";
  const testEmail = "billing-test@duynote.cl";

  beforeAll(async () => {
    process.env.DATABASE_URL = "pglite://memory";
    process.env.REVENIU_WEBHOOK_SECRET = "test-reveniu-secret";
    process.env.LEMONSQUEEZY_WEBHOOK_SECRET = "test-lemon-secret";

    const db = await getDb();
    await db
      .insert(users)
      .values({
        id: testUserId,
        cognitoSub: "sub-webhook-test-1",
        email: testEmail,
        displayName: "Billing Test",
      })
      .onConflictDoNothing();
  });

  it("verifies HMAC-SHA256 signatures safely", () => {
    const raw = '{"hello":"world"}';
    const secret = "super-secret";
    const validSig = sign(raw, secret);

    expect(verifyHmacSha256Signature(raw, secret, validSig)).toBe(true);
    expect(verifyHmacSha256Signature(raw, secret, `sha256=${validSig}`)).toBe(
      true
    );
    expect(verifyHmacSha256Signature(raw, secret, "deadbeef")).toBe(false);
    expect(verifyHmacSha256Signature(raw, secret, null)).toBe(false);
  });

  it("rejects invalid Reveniu signature with 401", async () => {
    const body = JSON.stringify({ event_id: "rev-bad-1", event: "subscription.activated" });
    const req = new Request("http://localhost/api/webhooks/reveniu", {
      method: "POST",
      headers: { "reveniu-signature": "0000" },
      body,
    });
    const res = await reveniuPost(req);
    expect(res.status).toBe(401);
  });

  it("processes Reveniu webhook once and marks replays as duplicate", async () => {
    const body = JSON.stringify({
      event_id: "rev-evt-1001",
      event: "subscription.activated",
      data: {
        subscription_id: "sub_rev_1",
        customer_id: "cus_rev_1",
        email: testEmail,
        external_id: testUserId,
        status: "active",
        plan_id: "pro_15h",
      },
    });
    const signature = sign(body, "test-reveniu-secret");

    const firstRes = await reveniuPost(
      new Request("http://localhost/api/webhooks/reveniu", {
        method: "POST",
        headers: { "reveniu-signature": signature },
        body,
      })
    );
    expect(firstRes.status).toBe(200);
    const firstJson = (await firstRes.json()) as {
      processed: boolean;
      duplicate: boolean;
      userMatched: boolean;
    };
    expect(firstJson.processed).toBe(true);
    expect(firstJson.duplicate).toBe(false);
    expect(firstJson.userMatched).toBe(true);

    const db = await getDb();
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, testUserId))
      .limit(1);
    expect(sub?.planId).toBe("pro_15h");
    expect(sub?.monthlyQuotaSeconds).toBe(54000);

    // Replay same event_id -> idempotent duplicate
    const secondRes = await reveniuPost(
      new Request("http://localhost/api/webhooks/reveniu", {
        method: "POST",
        headers: { "reveniu-signature": signature },
        body,
      })
    );
    expect(secondRes.status).toBe(200);
    const secondJson = (await secondRes.json()) as {
      processed: boolean;
      duplicate: boolean;
    };
    expect(secondJson.processed).toBe(false);
    expect(secondJson.duplicate).toBe(true);
  });

  it("processes Lemon Squeezy webhook idempotently", async () => {
    const body = JSON.stringify({
      meta: {
        event_name: "subscription_cancelled",
        webhook_id: "ls-evt-2002",
        custom_data: { user_id: testUserId },
      },
      data: {
        id: "ls_sub_2",
        attributes: {
          customer_id: "ls_cus_2",
          user_email: testEmail,
          status: "cancelled",
          cancelled: true,
        },
      },
    });
    const signature = sign(body, "test-lemon-secret");

    const res1 = await lemonPost(
      new Request("http://localhost/api/webhooks/lemonsqueezy", {
        method: "POST",
        headers: { "x-signature": signature },
        body,
      })
    );
    expect(res1.status).toBe(200);
    const j1 = (await res1.json()) as { processed: boolean; duplicate: boolean };
    expect(j1.processed).toBe(true);
    expect(j1.duplicate).toBe(false);

    const res2 = await lemonPost(
      new Request("http://localhost/api/webhooks/lemonsqueezy", {
        method: "POST",
        headers: { "x-signature": signature },
        body,
      })
    );
    const j2 = (await res2.json()) as { processed: boolean; duplicate: boolean };
    expect(j2.duplicate).toBe(true);
  });
});
