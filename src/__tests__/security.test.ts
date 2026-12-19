import { afterEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  resetRateLimitBuckets,
} from "@/lib/security/rateLimiter";
import { resolveS3Config } from "@/lib/storage/s3";

describe("rateLimiter", () => {
  afterEach(() => {
    resetRateLimitBuckets();
  });

  it("allows requests up to the limit, blocks overflow, and resets after window", () => {
    const start = 1_000_000;
    const opts = { limit: 2, windowMs: 60_000 };

    expect(checkRateLimit("user:1", { ...opts, nowMs: start }).allowed).toBe(true);
    expect(checkRateLimit("user:1", { ...opts, nowMs: start + 100 }).allowed).toBe(true);

    const blocked = checkRateLimit("user:1", { ...opts, nowMs: start + 200 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Different key is unaffected
    expect(checkRateLimit("user:2", { ...opts, nowMs: start + 200 }).allowed).toBe(true);

    // After window expires, requests are allowed again
    expect(
      checkRateLimit("user:1", { ...opts, nowMs: start + 60_500 }).allowed
    ).toBe(true);
  });
});

describe("resolveS3Config", () => {
  const prevEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...prevEnv };
  });

  it("prefers S3_* variables over AWS_S3_* for Amplify compatibility", () => {
    process.env.AWS_S3_BUCKET = "legacy-bucket";
    process.env.AWS_S3_REGION = "us-east-1";
    process.env.S3_BUCKET = "amplify-safe-bucket";
    process.env.S3_REGION = "us-east-2";

    const cfg = resolveS3Config();
    expect(cfg.bucket).toBe("amplify-safe-bucket");
    expect(cfg.region).toBe("us-east-2");
  });

  it("falls back to AWS_S3_* when S3_* is unset", () => {
    delete process.env.S3_BUCKET;
    delete process.env.S3_REGION;
    process.env.AWS_S3_BUCKET = "legacy-bucket";
    process.env.AWS_S3_REGION = "us-west-2";

    const cfg = resolveS3Config();
    expect(cfg.bucket).toBe("legacy-bucket");
    expect(cfg.region).toBe("us-west-2");
  });
});
