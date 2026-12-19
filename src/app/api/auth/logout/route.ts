import { NextResponse } from "next/server";
import { DEV_SESSION_COOKIE } from "@/lib/auth/mockAuth";
import {
  COGNITO_ACCESS_COOKIE,
  COGNITO_ID_COOKIE,
  COGNITO_REFRESH_COOKIE,
} from "@/lib/auth/requireUser";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(DEV_SESSION_COOKIE);
  res.cookies.delete(COGNITO_ID_COOKIE);
  res.cookies.delete(COGNITO_ACCESS_COOKIE);
  res.cookies.delete(COGNITO_REFRESH_COOKIE);
  return res;
}
