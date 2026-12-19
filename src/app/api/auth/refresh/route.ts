import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cognitoRefreshSession } from "@/lib/auth/cognitoClient";
import {
  COGNITO_ACCESS_COOKIE,
  COGNITO_ID_COOKIE,
  COGNITO_REFRESH_COOKIE,
} from "@/lib/auth/requireUser";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(COGNITO_REFRESH_COOKIE)?.value;
    if (!refreshToken) {
      return NextResponse.json(
        { error: "No hay refresh token disponible." },
        { status: 401 }
      );
    }

    const tokens = await cognitoRefreshSession(refreshToken);
    const res = NextResponse.json({ ok: true, expiresIn: tokens.expiresIn });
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
    return res;
  } catch {
    return NextResponse.json(
      { error: "Sesión expirada. Vuelve a iniciar sesión." },
      { status: 401 }
    );
  }
}
