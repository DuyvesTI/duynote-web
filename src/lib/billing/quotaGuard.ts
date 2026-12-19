import { and, eq, gte, sql } from "drizzle-orm";
import {
  getDb,
  usageLedger,
  type PlanId,
  type SubscriptionRecord,
} from "@/lib/db/client";
import { getQuotaGraceSeconds } from "./plans";

export type QuotaWarningLevel = "none" | "warn_80" | "limit_100";

export interface QuotaEvaluation {
  planId: PlanId;
  status: string;
  quotaSeconds: number;
  consumedSeconds: number;
  remainingSeconds: number;
  graceSeconds: number;
  percentUsed: number;
  warningLevel: QuotaWarningLevel;
  canStartNewRecording: boolean;
  canContinueActiveRecording: boolean;
  periodStart: string;
  periodEnd: string;
}

/**
 * Pure quota calculation (unit-testable without database).
 */
export function evaluateQuotaState(input: {
  planId: PlanId;
  status: string;
  quotaSeconds: number;
  consumedSeconds: number;
  graceSeconds?: number;
  periodStart: Date;
  periodEnd: Date;
}): QuotaEvaluation {
  const graceSeconds = input.graceSeconds ?? getQuotaGraceSeconds();
  const quotaSeconds = Math.max(1, input.quotaSeconds);
  const consumedSeconds = Math.max(0, input.consumedSeconds);
  const remainingSeconds = Math.max(0, quotaSeconds - consumedSeconds);
  const percentUsed = Math.min(
    100,
    Math.round((consumedSeconds / quotaSeconds) * 100)
  );

  let warningLevel: QuotaWarningLevel = "none";
  if (consumedSeconds >= quotaSeconds) {
    warningLevel = "limit_100";
  } else if (consumedSeconds / quotaSeconds >= 0.8) {
    warningLevel = "warn_80";
  }

  const subscriptionUsable =
    input.status === "trialing" || input.status === "active";

  const canStartNewRecording =
    subscriptionUsable && consumedSeconds < quotaSeconds;

  const canContinueActiveRecording =
    subscriptionUsable && consumedSeconds < quotaSeconds + graceSeconds;

  return {
    planId: input.planId,
    status: input.status,
    quotaSeconds,
    consumedSeconds,
    remainingSeconds,
    graceSeconds,
    percentUsed,
    warningLevel,
    canStartNewRecording,
    canContinueActiveRecording,
    periodStart: input.periodStart.toISOString(),
    periodEnd: input.periodEnd.toISOString(),
  };
}

export async function getUserQuotaStatus(
  userId: string,
  subscription: SubscriptionRecord
): Promise<QuotaEvaluation> {
  const db = await getDb();
  const [agg] = await db
    .select({
      total: sql<number>`coalesce(sum(${usageLedger.secondsConsumed}), 0)::int`,
    })
    .from(usageLedger)
    .where(
      and(
        eq(usageLedger.userId, userId),
        gte(usageLedger.periodStart, subscription.currentPeriodStart)
      )
    );

  const consumedSeconds = Number(agg?.total ?? 0);

  return evaluateQuotaState({
    planId: subscription.planId,
    status: subscription.status,
    quotaSeconds: subscription.monthlyQuotaSeconds,
    consumedSeconds,
    periodStart: subscription.currentPeriodStart,
    periodEnd: subscription.currentPeriodEnd,
  });
}
