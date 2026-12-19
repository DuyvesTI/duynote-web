import { NextResponse } from "next/server";
import { z } from "zod";
import {
  cognitoConfirmSignUp,
  cognitoResendConfirmationCode,
} from "@/lib/auth/cognitoClient";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimiter";

const confirmSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("confirm"),
    email: z.string().email("Correo electrónico inválido."),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Ingresa el código de 6 dígitos enviado a tu correo."),
  }),
  z.object({
    action: z.literal("resend"),
    email: z.string().email("Correo electrónico inválido."),
  }),
]);

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(`auth:confirm:${getClientIp(request)}`, {
      limit: 10,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Demasiados intentos. Espera un minuto antes de volver a intentar." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }

    if (parsed.data.action === "resend") {
      await cognitoResendConfirmationCode(parsed.data.email);
      return NextResponse.json({
        ok: true,
        message: "Te reenviamos el código de verificación a tu correo.",
      });
    }

    await cognitoConfirmSignUp(parsed.data.email, parsed.data.code);
    return NextResponse.json({
      ok: true,
      confirmed: true,
      message: "Cuenta verificada correctamente. Ya puedes iniciar sesión.",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo verificar el código.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
