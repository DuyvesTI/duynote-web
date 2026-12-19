import { NextResponse } from "next/server";
import {
  parseMercadoPagoWebhook,
  verifyMercadoPagoSignature,
  type MercadoPagoPreapproval,
} from "@/lib/billing/mercadoPagoAdapter";
import { processBillingWebhookEvent } from "@/lib/billing/webhookProcessor";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const url = new URL(request.url);
    const parsed = JSON.parse(rawBody) as {
      data?: { id?: string | number };
      id?: string | number;
    };
    const dataId =
      url.searchParams.get("data.id") ||
      (parsed.data?.id ? String(parsed.data.id) : null) ||
      (parsed.id ? String(parsed.id) : null);

    const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
    if (webhookSecret) {
      const valid = verifyMercadoPagoSignature({
        signatureHeader: request.headers.get("x-signature"),
        requestIdHeader: request.headers.get("x-request-id"),
        dataId,
        secret: webhookSecret,
      });
      if (!valid) {
        return NextResponse.json(
          { error: "Firma de Mercado Pago inválida." },
          { status: 401 }
        );
      }
    }

    let preapproval: MercadoPagoPreapproval | null = null;
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
    if (accessToken && dataId) {
      const mpRes = await fetch(
        `https://api.mercadopago.com/preapproval/${encodeURIComponent(dataId)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (mpRes.ok) {
        preapproval = (await mpRes.json()) as MercadoPagoPreapproval;
      }
    }

    const event = parseMercadoPagoWebhook(rawBody, preapproval);
    const result = await processBillingWebhookEvent(event);

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error procesando webhook.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
