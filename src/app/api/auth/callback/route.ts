import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCognitoOAuthCode } from "@/lib/auth/cognitoClient";
import {
  COGNITO_ACCESS_COOKIE,
  COGNITO_ID_COOKIE,
  COGNITO_REFRESH_COOKIE,
} from "@/lib/auth/requireUser";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const appOrigin =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || url.origin || "http://localhost:3000";

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=missing_code", appOrigin));
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("duynote_oauth_state")?.value;
  if (!expectedState || !state || expectedState !== state) {
    return NextResponse.redirect(new URL("/login?error=invalid_state", appOrigin));
  }

  try {
    const tokens = await exchangeCognitoOAuthCode(code);
    const res = NextResponse.redirect(new URL("/notes", appOrigin));
    const secure = process.env.NODE_ENV === "production";

    res.cookies.delete("duynote_oauth_state");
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
  } catch {
    return NextResponse.redirect(
      new URL("/login?error=oauth_exchange_failed", appOrigin)
    );
  }
}
