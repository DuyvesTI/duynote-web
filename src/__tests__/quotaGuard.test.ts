import { describe, expect, it } from "vitest";
import { evaluateQuotaState } from "@/lib/billing/quotaGuard";

describe("Quota Guard calculations", () => {
  const periodStart = new Date("2026-12-01T00:00:00.000Z");
  const periodEnd = new Date("2027-01-01T00:00:00.000Z");

  it("allows starting and continuing when below 80%", () => {
    const q = evaluateQuotaState({
      planId: "trial",
      status: "trialing",
      quotaSeconds: 3600,
      consumedSeconds: 1800,
      graceSeconds: 600,
      periodStart,
      periodEnd,
    });
    expect(q.percentUsed).toBe(50);
    expect(q.warningLevel).toBe("none");
    expect(q.canStartNewRecording).toBe(true);
    expect(q.canContinueActiveRecording).toBe(true);
  });

  it("triggers warn_80 at 80% usage", () => {
    const q = evaluateQuotaState({
      planId: "trial",
      status: "trialing",
      quotaSeconds: 3600,
      consumedSeconds: 2900,
      graceSeconds: 600,
      periodStart,
      periodEnd,
    });
    expect(q.warningLevel).toBe("warn_80");
    expect(q.canStartNewRecording).toBe(true);
    expect(q.canContinueActiveRecording).toBe(true);
  });

  it("blocks new recordings at 100% but permits active recording within grace margin", () => {
    const q = evaluateQuotaState({
      planId: "trial",
      status: "trialing",
      quotaSeconds: 3600,
      consumedSeconds: 3800,
      graceSeconds: 600,
      periodStart,
      periodEnd,
    });
    expect(q.warningLevel).toBe("limit_100");
    expect(q.remainingSeconds).toBe(0);
    expect(q.canStartNewRecording).toBe(false);
    expect(q.canContinueActiveRecording).toBe(true);
  });

  it("blocks active recordings once grace margin is also exhausted", () => {
    const q = evaluateQuotaState({
      planId: "pro_15h",
      status: "active",
      quotaSeconds: 54000,
      consumedSeconds: 54600,
      graceSeconds: 600,
      periodStart,
      periodEnd,
    });
    expect(q.canStartNewRecording).toBe(false);
    expect(q.canContinueActiveRecording).toBe(false);
  });
});
