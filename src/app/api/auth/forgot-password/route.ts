import { NextResponse } from "next/server";
import { z } from "zod";
import {
  cognitoConfirmForgotPassword,
  cognitoForgotPassword,
} from "@/lib/auth/cognitoClient";

const forgotSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("request"),
    email: z.string().email("Correo electrónico inválido."),
  }),
  z.object({
    action: z.literal("confirm"),
    email: z.string().email("Correo electrónico inválido."),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Ingresa el código de 6 dígitos enviado a tu correo."),
    newPassword: z
      .string()
      .min(8, "La nueva contraseña debe tener al menos 8 caracteres."),
  }),
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }

    if (parsed.data.action === "request") {
      await cognitoForgotPassword(parsed.data.email);
      return NextResponse.json({
        ok: true,
        message: "Enviamos un código de recuperación a tu correo electrónico.",
      });
    }

    await cognitoConfirmForgotPassword(
      parsed.data.email,
      parsed.data.code,
      parsed.data.newPassword
    );
    return NextResponse.json({
      ok: true,
      reset: true,
      message: "Contraseña actualizada. Ya puedes iniciar sesión.",
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "No fue posible procesar la recuperación de contraseña.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
