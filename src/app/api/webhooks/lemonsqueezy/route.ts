import { NextResponse } from "next/server";
import { parseLemonSqueezyWebhook } from "@/lib/billing/lemonSqueezyAdapter";
import {
  processBillingWebhookEvent,
  verifyHmacSha256Signature,
} from "@/lib/billing/webhookProcessor";

export async function POST(request: Request) {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "LEMONSQUEEZY_WEBHOOK_SECRET no configurado en el servidor." },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!verifyHmacSha256Signature(rawBody, secret, signature)) {
    return NextResponse.json(
      { error: "Firma criptográfica de Lemon Squeezy inválida." },
      { status: 401 }
    );
  }

  try {
    const normalized = parseLemonSqueezyWebhook(rawBody);
    const result = await processBillingWebhookEvent(normalized);
    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Error procesando webhook Lemon Squeezy.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
