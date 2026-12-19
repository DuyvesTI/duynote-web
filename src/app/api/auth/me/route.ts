import { NextResponse } from "next/server";
import { getOptionalSession } from "@/lib/auth/requireUser";
import { isMockAuthEnabled } from "@/lib/auth/mockAuth";

export async function GET(request: Request) {
  const session = await getOptionalSession(request);
  if (!session) {
    return NextResponse.json(
      { authenticated: false, mockAuthEnabled: isMockAuthEnabled() },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    mode: session.identity.mode,
    user: {
      id: session.user.id,
      email: session.user.email,
      displayName: session.user.displayName,
      avatarUrl: session.user.avatarUrl,
    },
    subscription: {
      planId: session.subscription.planId,
      status: session.subscription.status,
      provider: session.subscription.provider,
      monthlyQuotaSeconds: session.subscription.monthlyQuotaSeconds,
      currentPeriodStart: session.subscription.currentPeriodStart,
      currentPeriodEnd: session.subscription.currentPeriodEnd,
    },
  });
}
