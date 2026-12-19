import crypto from "node:crypto";
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  SignUpCommand,
} from "@aws-sdk/client-cognito-identity-provider";

function computeSecretHash(
  username: string,
  clientId: string,
  clientSecret: string
): string {
  return crypto
    .createHmac("sha256", clientSecret)
    .update(username + clientId)
    .digest("base64");
}

function getClient() {
  const region = process.env.COGNITO_REGION?.trim() || "us-east-1";
  return new CognitoIdentityProviderClient({ region });
}

export async function cognitoPasswordLogin(email: string, password: string) {
  const clientId = process.env.COGNITO_CLIENT_ID?.trim();
  const clientSecret = process.env.COGNITO_CLIENT_SECRET?.trim();
  if (!clientId) {
    throw new Error("COGNITO_CLIENT_ID no está configurado.");
  }

  const authParameters: Record<string, string> = {
    USERNAME: email.trim().toLowerCase(),
    PASSWORD: password,
  };
  if (clientSecret) {
    authParameters.SECRET_HASH = computeSecretHash(
      authParameters.USERNAME,
      clientId,
      clientSecret
    );
  }

  const client = getClient();
  const res = await client.send(
    new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: clientId,
      AuthParameters: authParameters,
    })
  );

  const idToken = res.AuthenticationResult?.IdToken;
  const accessToken = res.AuthenticationResult?.AccessToken;
  if (!idToken) {
    throw new Error(
      "Cognito no devolvió IdToken. Verifica el flujo USER_PASSWORD_AUTH o confirmación de cuenta."
    );
  }

  return {
    idToken,
    accessToken: accessToken ?? idToken,
    expiresIn: res.AuthenticationResult?.ExpiresIn ?? 3600,
  };
}

export async function cognitoPasswordSignUp(
  email: string,
  password: string,
  displayName?: string
) {
  const clientId = process.env.COGNITO_CLIENT_ID?.trim();
  const clientSecret = process.env.COGNITO_CLIENT_SECRET?.trim();
  if (!clientId) {
    throw new Error("COGNITO_CLIENT_ID no está configurado.");
  }

  const username = email.trim().toLowerCase();
  const client = getClient();
  const res = await client.send(
    new SignUpCommand({
      ClientId: clientId,
      Username: username,
      Password: password,
      SecretHash: clientSecret
        ? computeSecretHash(username, clientId, clientSecret)
        : undefined,
      UserAttributes: [
        { Name: "email", Value: username },
        ...(displayName?.trim()
          ? [{ Name: "name", Value: displayName.trim() }]
          : []),
      ],
    })
  );

  return {
    userConfirmed: Boolean(res.UserConfirmed),
    userSub: res.UserSub ?? null,
  };
}

export function buildCognitoGoogleOAuthUrl(state: string): string {
  const domain = process.env.COGNITO_DOMAIN?.trim().replace(/\/+$/, "");
  const clientId = process.env.COGNITO_CLIENT_ID?.trim();
  const redirectUri =
    process.env.COGNITO_REDIRECT_URI?.trim() ||
    `${process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"}/api/auth/callback`;

  if (!domain || !clientId) {
    throw new Error(
      "COGNITO_DOMAIN y COGNITO_CLIENT_ID son obligatorios para Google OAuth."
    );
  }

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "openid email profile",
    identity_provider: "Google",
    state,
  });

  return `${domain}/oauth2/authorize?${params.toString()}`;
}

export async function exchangeCognitoOAuthCode(code: string) {
  const domain = process.env.COGNITO_DOMAIN?.trim().replace(/\/+$/, "");
  const clientId = process.env.COGNITO_CLIENT_ID?.trim();
  const clientSecret = process.env.COGNITO_CLIENT_SECRET?.trim();
  const redirectUri =
    process.env.COGNITO_REDIRECT_URI?.trim() ||
    `${process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"}/api/auth/callback`;

  if (!domain || !clientId) {
    throw new Error("COGNITO_DOMAIN y COGNITO_CLIENT_ID son obligatorios.");
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: clientId,
    code,
    redirect_uri: redirectUri,
  });

  const headers: Record<string, string> = {
    "Content-Type": "application/x-www-form-urlencoded",
  };
  if (clientSecret) {
    headers.Authorization = `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
  }

  const response = await fetch(`${domain}/oauth2/token`, {
    method: "POST",
    headers,
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error intercambiando código OAuth en Cognito: ${text}`);
  }

  const data = (await response.json()) as {
    id_token?: string;
    access_token?: string;
    expires_in?: number;
  };

  if (!data.id_token) {
    throw new Error("Cognito OAuth no devolvió id_token.");
  }

  return {
    idToken: data.id_token,
    accessToken: data.access_token ?? data.id_token,
    expiresIn: data.expires_in ?? 3600,
  };
}
