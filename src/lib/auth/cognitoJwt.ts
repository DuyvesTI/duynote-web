import { createRemoteJWKSet, jwtVerify } from "jose";

export interface VerifiedIdentity {
  sub: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  mode: "cognito" | "mock";
}

let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;
let cachedJwksUrl: string | null = null;

function getCognitoConfig() {
  const region = process.env.COGNITO_REGION?.trim();
  const userPoolId = process.env.COGNITO_USER_POOL_ID?.trim();
  const clientId = process.env.COGNITO_CLIENT_ID?.trim();
  if (!region || !userPoolId || !clientId) {
    throw new Error(
      "Configuración de Amazon Cognito incompleta (COGNITO_REGION, COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID)."
    );
  }
  const issuer = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`;
  return { region, userPoolId, clientId, issuer };
}

export async function verifyCognitoJwt(token: string): Promise<VerifiedIdentity> {
  const { issuer, clientId } = getCognitoConfig();
  const jwksUrl = `${issuer}/.well-known/jwks.json`;

  if (!cachedJwks || cachedJwksUrl !== jwksUrl) {
    cachedJwks = createRemoteJWKSet(new URL(jwksUrl));
    cachedJwksUrl = jwksUrl;
  }

  const { payload } = await jwtVerify(token, cachedJwks, {
    issuer,
  });

  const tokenUse = payload.token_use;
  if (tokenUse === "id") {
    if (payload.aud !== clientId) {
      throw new Error("Audience inválida en Cognito ID token.");
    }
  } else if (tokenUse === "access") {
    if (payload.client_id !== clientId) {
      throw new Error("client_id inválido en Cognito Access token.");
    }
  } else {
    throw new Error("token_use no soportado en JWT de Cognito.");
  }

  const sub = typeof payload.sub === "string" ? payload.sub : "";
  const email =
    typeof payload.email === "string"
      ? payload.email
      : typeof payload["cognito:username"] === "string"
        ? payload["cognito:username"]
        : "";

  if (!sub || !email) {
    throw new Error("El token de Cognito no contiene sub o email.");
  }

  return {
    sub,
    email: email.toLowerCase(),
    displayName:
      typeof payload.name === "string" ? payload.name : email.split("@")[0],
    avatarUrl: typeof payload.picture === "string" ? payload.picture : undefined,
    mode: "cognito",
  };
}
