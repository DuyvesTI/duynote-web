import { NextResponse } from "next/server";
import {
  parsePaddleWebhook,
  verifyPaddleSignature,
} from "@/lib/billing/paddleAdapter";
import { processBillingWebhookEvent } from "@/lib/billing/webhookProcessor";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET?.trim();

    if (webhookSecret) {
      const signature = request.headers.get("paddle-signature");
      if (!verifyPaddleSignature(rawBody, webhookSecret, signature)) {
        return NextResponse.json(
          { error: "Firma de Paddle inválida." },
          { status: 401 }
        );
      }
    }

    const event = parsePaddleWebhook(rawBody);
    const result = await processBillingWebhookEvent(event);

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error procesando webhook de Paddle.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
