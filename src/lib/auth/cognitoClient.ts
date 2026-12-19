import crypto from "node:crypto";
import {
  CognitoIdentityProviderClient,
  ConfirmForgotPasswordCommand,
  ConfirmSignUpCommand,
  ForgotPasswordCommand,
  InitiateAuthCommand,
  ResendConfirmationCodeCommand,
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

function requireCognitoClientConfig() {
  const clientId = process.env.COGNITO_CLIENT_ID?.trim();
  const clientSecret = process.env.COGNITO_CLIENT_SECRET?.trim();
  if (!clientId) {
    throw new Error("COGNITO_CLIENT_ID no está configurado.");
  }
  return { clientId, clientSecret };
}

export async function cognitoPasswordLogin(email: string, password: string) {
  const { clientId, clientSecret } = requireCognitoClientConfig();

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
    refreshToken: res.AuthenticationResult?.RefreshToken ?? null,
    expiresIn: res.AuthenticationResult?.ExpiresIn ?? 3600,
  };
}

export async function cognitoPasswordSignUp(
  email: string,
  password: string,
  displayName?: string
) {
  const { clientId, clientSecret } = requireCognitoClientConfig();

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

export async function cognitoConfirmSignUp(email: string, code: string) {
  const { clientId, clientSecret } = requireCognitoClientConfig();
  const username = email.trim().toLowerCase();
  const client = getClient();
  await client.send(
    new ConfirmSignUpCommand({
      ClientId: clientId,
      Username: username,
      ConfirmationCode: code.trim(),
      SecretHash: clientSecret
        ? computeSecretHash(username, clientId, clientSecret)
        : undefined,
    })
  );
  return { confirmed: true };
}

export async function cognitoResendConfirmationCode(email: string) {
  const { clientId, clientSecret } = requireCognitoClientConfig();
  const username = email.trim().toLowerCase();
  const client = getClient();
  await client.send(
    new ResendConfirmationCodeCommand({
      ClientId: clientId,
      Username: username,
      SecretHash: clientSecret
        ? computeSecretHash(username, clientId, clientSecret)
        : undefined,
    })
  );
  return { resent: true };
}

export async function cognitoForgotPassword(email: string) {
  const { clientId, clientSecret } = requireCognitoClientConfig();
  const username = email.trim().toLowerCase();
  const client = getClient();
  await client.send(
    new ForgotPasswordCommand({
      ClientId: clientId,
      Username: username,
      SecretHash: clientSecret
        ? computeSecretHash(username, clientId, clientSecret)
        : undefined,
    })
  );
  return { sent: true };
}

export async function cognitoConfirmForgotPassword(
  email: string,
  code: string,
  newPassword: string
) {
  const { clientId, clientSecret } = requireCognitoClientConfig();
  const username = email.trim().toLowerCase();
  const client = getClient();
  await client.send(
    new ConfirmForgotPasswordCommand({
      ClientId: clientId,
      Username: username,
      ConfirmationCode: code.trim(),
      Password: newPassword,
      SecretHash: clientSecret
        ? computeSecretHash(username, clientId, clientSecret)
        : undefined,
    })
  );
  return { reset: true };
}

export async function cognitoRefreshSession(
  refreshToken: string,
  username?: string
) {
  const { clientId, clientSecret } = requireCognitoClientConfig();
  const authParameters: Record<string, string> = {
    REFRESH_TOKEN: refreshToken,
  };
  if (clientSecret && username) {
    authParameters.SECRET_HASH = computeSecretHash(
      username.trim().toLowerCase(),
      clientId,
      clientSecret
    );
  }

  const client = getClient();
  const res = await client.send(
    new InitiateAuthCommand({
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: clientId,
      AuthParameters: authParameters,
    })
  );

  const idToken = res.AuthenticationResult?.IdToken;
  const accessToken = res.AuthenticationResult?.AccessToken;
  if (!idToken) {
    throw new Error("No se pudo renovar la sesión en Cognito.");
  }

  return {
    idToken,
    accessToken: accessToken ?? idToken,
    expiresIn: res.AuthenticationResult?.ExpiresIn ?? 3600,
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
    refresh_token?: string;
    expires_in?: number;
  };

  if (!data.id_token) {
    throw new Error("Cognito OAuth no devolvió id_token.");
  }

  return {
    idToken: data.id_token,
    accessToken: data.access_token ?? data.id_token,
    refreshToken: data.refresh_token ?? null,
    expiresIn: data.expires_in ?? 3600,
  };
}
