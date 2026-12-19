import { SignJWT, jwtVerify } from "jose";
import type { VerifiedIdentity } from "./cognitoJwt";

export const DEV_SESSION_COOKIE = "duynote_dev_session";

export function isMockAuthEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" && process.env.AUTH_MODE === "mock"
  );
}

function getMockSecretKey(): Uint8Array {
  if (!isMockAuthEnabled()) {
    throw new Error(
      "AUTH_MODE=mock está estrictamente prohibido en producción."
    );
  }
  const secret =
    process.env.MOCK_AUTH_SECRET?.trim() ||
    "duynote-dev-only-mock-secret-32-chars-minimum";
  return new TextEncoder().encode(secret);
}

export async function signMockSessionToken(input: {
  email: string;
  displayName?: string;
}): Promise<string> {
  const key = getMockSecretKey();
  const normalizedEmail = input.email.trim().toLowerCase();
  const sub = `mock_${Buffer.from(normalizedEmail).toString("base64url")}`;
  return new SignJWT({
    sub,
    email: normalizedEmail,
    name: input.displayName?.trim() || normalizedEmail.split("@")[0],
    mode: "mock",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifyMockSessionToken(
  token: string
): Promise<VerifiedIdentity> {
  const key = getMockSecretKey();
  const { payload } = await jwtVerify(token, key, {
    algorithms: ["HS256"],
  });

  const sub = typeof payload.sub === "string" ? payload.sub : "";
  const email = typeof payload.email === "string" ? payload.email : "";
  if (!sub || !email) {
    throw new Error("Sesión mock inválida.");
  }

  return {
    sub,
    email,
    displayName:
      typeof payload.name === "string" ? payload.name : email.split("@")[0],
    mode: "mock",
  };
}
