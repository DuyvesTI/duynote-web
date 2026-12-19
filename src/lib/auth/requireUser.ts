import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import {
  getDb,
  subscriptions,
  users,
  type SubscriptionRecord,
  type UserRecord,
} from "@/lib/db/client";
import { verifyCognitoJwt, type VerifiedIdentity } from "./cognitoJwt";
import {
  DEV_SESSION_COOKIE,
  isMockAuthEnabled,
  verifyMockSessionToken,
} from "./mockAuth";

export const COGNITO_ID_COOKIE = "duynote_id_token";
export const COGNITO_ACCESS_COOKIE = "duynote_access_token";
export const COGNITO_REFRESH_COOKIE = "duynote_refresh_token";

export interface AuthenticatedContext {
  user: UserRecord;
  subscription: SubscriptionRecord;
  identity: VerifiedIdentity;
}

export class UnauthorizedError extends Error {
  constructor(message = "No autenticado.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

function getTrialQuotaSeconds(): number {
  const parsed = Number(process.env.QUOTA_TRIAL_SECONDS ?? "3600");
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 3600;
}

async function resolveIdentityFromRequest(
  request?: Request
): Promise<VerifiedIdentity | null> {
  let authHeader: string | null = null;
  if (request) {
    authHeader = request.headers.get("authorization");
  } else {
    const h = await headers();
    authHeader = h.get("authorization");
  }

  const cookieStore = await cookies();

  // 1. Bearer token (Cognito JWT, or mock JWT in dev)
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      if (isMockAuthEnabled()) {
        try {
          return await verifyMockSessionToken(token);
        } catch {
          // Fall through to Cognito verification if real token provided in dev
        }
      }
      return await verifyCognitoJwt(token);
    }
  }

  // 2. Mock cookie (strictly dev-only)
  if (isMockAuthEnabled()) {
    const devCookie = cookieStore.get(DEV_SESSION_COOKIE)?.value;
    if (devCookie) {
      return await verifyMockSessionToken(devCookie);
    }
  }

  // 3. Cognito HttpOnly cookie
  const idToken =
    cookieStore.get(COGNITO_ID_COOKIE)?.value ||
    cookieStore.get(COGNITO_ACCESS_COOKIE)?.value;
  if (idToken) {
    return await verifyCognitoJwt(idToken);
  }

  return null;
}

async function upsertUserAndSubscription(
  identity: VerifiedIdentity
): Promise<{ user: UserRecord; subscription: SubscriptionRecord }> {
  const db = await getDb();
  const now = new Date();

  let [user] = await db
    .select()
    .from(users)
    .where(eq(users.cognitoSub, identity.sub))
    .limit(1);

  if (!user) {
    const [byEmail] = await db
      .select()
      .from(users)
      .where(eq(users.email, identity.email))
      .limit(1);

    if (byEmail) {
      const [updated] = await db
        .update(users)
        .set({
          cognitoSub: identity.sub,
          displayName: identity.displayName ?? byEmail.displayName,
          avatarUrl: identity.avatarUrl ?? byEmail.avatarUrl,
          updatedAt: now,
        })
        .where(eq(users.id, byEmail.id))
        .returning();
      user = updated;
    } else {
      const newId = crypto.randomUUID();
      const [created] = await db
        .insert(users)
        .values({
          id: newId,
          cognitoSub: identity.sub,
          email: identity.email,
          displayName: identity.displayName ?? identity.email.split("@")[0],
          avatarUrl: identity.avatarUrl ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      user = created;
    }
  }

  let [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (!subscription) {
    const periodStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0)
    );
    const periodEnd = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0)
    );
    const [createdSub] = await db
      .insert(subscriptions)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        planId: "trial",
        status: "trialing",
        provider: "internal",
        monthlyQuotaSeconds: getTrialQuotaSeconds(),
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        updatedAt: now,
      })
      .returning();
    subscription = createdSub;
  } else if (now >= subscription.currentPeriodEnd) {
    const nextPeriodStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0)
    );
    const nextPeriodEnd = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0)
    );

    if (subscription.cancelAtPeriodEnd) {
      const [downgraded] = await db
        .update(subscriptions)
        .set({
          planId: "trial",
          status: "trialing",
          monthlyQuotaSeconds: getTrialQuotaSeconds(),
          currentPeriodStart: nextPeriodStart,
          currentPeriodEnd: nextPeriodEnd,
          cancelAtPeriodEnd: false,
          updatedAt: now,
        })
        .where(eq(subscriptions.id, subscription.id))
        .returning();
      subscription = downgraded;
    } else if (subscription.planId === "trial") {
      const [rolled] = await db
        .update(subscriptions)
        .set({
          status: "trialing",
          monthlyQuotaSeconds: getTrialQuotaSeconds(),
          currentPeriodStart: nextPeriodStart,
          currentPeriodEnd: nextPeriodEnd,
          updatedAt: now,
        })
        .where(eq(subscriptions.id, subscription.id))
        .returning();
      subscription = rolled;
    }
  }

  return { user, subscription };
}

export async function getOptionalSession(
  request?: Request
): Promise<AuthenticatedContext | null> {
  try {
    const identity = await resolveIdentityFromRequest(request);
    if (!identity) return null;
    const { user, subscription } = await upsertUserAndSubscription(identity);
    return { user, subscription, identity };
  } catch {
    return null;
  }
}

export async function requireUser(
  request?: Request
): Promise<AuthenticatedContext> {
  const identity = await resolveIdentityFromRequest(request).catch(() => null);
  if (!identity) {
    throw new UnauthorizedError("Debes iniciar sesión para acceder a este recurso.");
  }
  const { user, subscription } = await upsertUserAndSubscription(identity);
  return { user, subscription, identity };
}

export function handleApiError(error: unknown) {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  const message =
    process.env.NODE_ENV === "production"
      ? "Error interno del servidor."
      : error instanceof Error
        ? error.message
        : "Error interno del servidor.";
  return NextResponse.json({ error: message }, { status: 500 });
}
