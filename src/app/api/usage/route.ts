import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, usageLedger } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";
import { getUserQuotaStatus } from "@/lib/billing/quotaGuard";
import { PLANS } from "@/lib/billing/plans";

export async function GET(request: Request) {
  try {
    const { user, subscription } = await requireUser(request);
    const quota = await getUserQuotaStatus(user.id, subscription);
    const db = await getDb();

    const recentEntries = await db
      .select({
        id: usageLedger.id,
        recordingId: usageLedger.recordingId,
        secondsConsumed: usageLedger.secondsConsumed,
        reason: usageLedger.reason,
        createdAt: usageLedger.createdAt,
      })
      .from(usageLedger)
      .where(eq(usageLedger.userId, user.id))
      .orderBy(desc(usageLedger.createdAt))
      .limit(30);

    const aiConfigured = Boolean(
      process.env.GROQ_API_KEY?.trim() ||
        process.env.DEEPGRAM_API_KEY?.trim() ||
        process.env.GEMINI_API_KEY?.trim() ||
        process.env.OPENAI_API_KEY?.trim()
    );

    const availableProviders = {
      mercadopago: Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN?.trim()),
      paddle: Boolean(
        process.env.PADDLE_API_KEY?.trim() &&
          process.env.PADDLE_PRICE_ID_PRO_15H?.trim()
      ),
    };

    return NextResponse.json({
      quota,
      aiConfigured,
      availableProviders,
      plan: PLANS[subscription.planId],
      subscription: {
        planId: subscription.planId,
        status: subscription.status,
        provider: subscription.provider,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      },
      recentEntries,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
