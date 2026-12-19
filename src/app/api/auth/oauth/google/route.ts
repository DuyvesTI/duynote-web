import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildCognitoGoogleOAuthUrl } from "@/lib/auth/cognitoClient";
import { isMockAuthEnabled } from "@/lib/auth/mockAuth";

export async function GET() {
  if (isMockAuthEnabled()) {
    return NextResponse.redirect(
      new URL(
        "/login?notice=oauth_mock",
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      )
    );
  }

  try {
    const state = crypto.randomBytes(16).toString("hex");
    const authorizeUrl = buildCognitoGoogleOAuthUrl(state);
    const res = NextResponse.redirect(authorizeUrl);
    res.cookies.set("duynote_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
    return res;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error configurando Google OAuth.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
