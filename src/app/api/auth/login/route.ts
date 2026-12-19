import { NextResponse } from "next/server";
import { z } from "zod";
import {
  cognitoPasswordLogin,
  cognitoPasswordSignUp,
} from "@/lib/auth/cognitoClient";
import {
  DEV_SESSION_COOKIE,
  isMockAuthEnabled,
  signMockSessionToken,
} from "@/lib/auth/mockAuth";
import {
  COGNITO_ACCESS_COOKIE,
  COGNITO_ID_COOKIE,
  COGNITO_REFRESH_COOKIE,
} from "@/lib/auth/requireUser";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimiter";

const loginSchema = z.object({
  email: z.string().email("Correo electrónico inválido."),
  password: z.string().optional(),
  displayName: z.string().max(100).optional(),
  action: z.enum(["login", "signup"]).optional().default("login"),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(`auth:login:${getClientIp(request)}`, {
      limit: 20,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Demasiados intentos. Espera unos segundos e intenta nuevamente." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }

    const { email, password, displayName, action } = parsed.data;

    if (isMockAuthEnabled()) {
      const token = await signMockSessionToken({ email, displayName });
      const res = NextResponse.json({
        ok: true,
        mode: "mock",
        email: email.toLowerCase(),
      });
      res.cookies.set(DEV_SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    if (action === "signup") {
      const result = await cognitoPasswordSignUp(email, password, displayName);
      return NextResponse.json({
        ok: true,
        requiresConfirmation: !result.userConfirmed,
        message: result.userConfirmed
          ? "Cuenta creada. Ya puedes iniciar sesión."
          : "Te enviamos un código de verificación a tu correo.",
      });
    }

    const tokens = await cognitoPasswordLogin(email, password);
    const res = NextResponse.json({ ok: true, mode: "cognito" });
    const secure = process.env.NODE_ENV === "production";

    res.cookies.set(COGNITO_ID_COOKIE, tokens.idToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: tokens.expiresIn,
    });
    res.cookies.set(COGNITO_ACCESS_COOKIE, tokens.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: tokens.expiresIn,
    });
    if (tokens.refreshToken) {
      res.cookies.set(COGNITO_REFRESH_COOKIE, tokens.refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return res;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No fue posible iniciar sesión.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
