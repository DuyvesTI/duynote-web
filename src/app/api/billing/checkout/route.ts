import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";
import { getPaddleApiBaseUrl } from "@/lib/billing/paddleAdapter";
import { PLANS } from "@/lib/billing/plans";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimiter";

const checkoutSchema = z.object({
  provider: z.enum(["mercadopago", "paddle", "lemonsqueezy", "reveniu"]),
  planId: z.enum(["pro_15h"]).optional().default("pro_15h"),
  action: z.enum(["checkout", "portal"]).optional().default("checkout"),
});

export async function POST(request: Request) {
  try {
    const { user, subscription } = await requireUser(request);
    const rl = checkRateLimit(`billing:${user.id}:${getClientIp(request)}`, {
      limit: 10,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error:
            "Demasiadas solicitudes de facturación. Intenta en unos segundos.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Proveedor de pago inválido." },
        { status: 400 }
      );
    }

    const { provider, action } = parsed.data;
    const appOrigin =
      process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

    if (action === "portal") {
      if (provider === "paddle") {
        const paddleKey = process.env.PADDLE_API_KEY?.trim();
        if (paddleKey && subscription.externalCustomerId) {
          const portalRes = await fetch(
            `${getPaddleApiBaseUrl()}/customers/${encodeURIComponent(
              subscription.externalCustomerId
            )}/portal-sessions`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${paddleKey}`,
                "Content-Type": "application/json",
              },
            }
          );
          if (portalRes.ok) {
            const portalJson = (await portalRes.json()) as {
              data?: { urls?: { general?: { overview?: string } } };
            };
            const sessionUrl = portalJson.data?.urls?.general?.overview;
            if (sessionUrl) {
              return NextResponse.json({ provider, portalUrl: sessionUrl });
            }
          }
        }
        const fallbackPaddlePortal =
          process.env.PADDLE_PORTAL_URL?.trim() ||
          "https://customer-portal.paddle.com";
        return NextResponse.json({ provider, portalUrl: fallbackPaddlePortal });
      }

      const portalUrl =
        provider === "mercadopago"
          ? process.env.MERCADOPAGO_PORTAL_URL?.trim() ||
            "https://www.mercadopago.cl/subscriptions"
          : provider === "reveniu"
            ? process.env.REVENIU_PORTAL_URL?.trim() || null
            : process.env.LEMONSQUEEZY_PORTAL_URL?.trim() || null;

      if (!portalUrl) {
        return NextResponse.json(
          {
            error:
              "El portal de gestión aún no está configurado para este medio de pago.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({ provider, portalUrl });
    }

    if (provider === "mercadopago") {
      const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
      if (!accessToken) {
        return NextResponse.json(
          {
            error:
              "Mercado Pago aún no está configurado en el servidor (falta MERCADOPAGO_ACCESS_TOKEN).",
          },
          { status: 500 }
        );
      }

      const mpRes = await fetch("https://api.mercadopago.com/preapproval", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reason: "DuyNote Pro 15h — Suscripción mensual",
          external_reference: user.id,
          payer_email: user.email,
          back_url: `${appOrigin}/billing?checkout=success`,
          auto_recurring: {
            frequency: 1,
            frequency_type: "months",
            transaction_amount: PLANS.pro_15h.priceClpMonthly,
            currency_id: "CLP",
          },
        }),
      });

      const mpJson = (await mpRes.json()) as {
        init_point?: string;
        message?: string;
      };

      if (!mpRes.ok || !mpJson.init_point) {
        return NextResponse.json(
          {
            error:
              mpJson.message ||
              "No fue posible crear la suscripción en Mercado Pago.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        provider,
        checkoutUrl: mpJson.init_point,
        portalUrl:
          process.env.MERCADOPAGO_PORTAL_URL?.trim() ||
          "https://www.mercadopago.cl/subscriptions",
      });
    }

    if (provider === "paddle") {
      const paddleKey = process.env.PADDLE_API_KEY?.trim();
      const priceId = process.env.PADDLE_PRICE_ID_PRO_15H?.trim();
      if (!paddleKey || !priceId) {
        return NextResponse.json(
          {
            error:
              "Paddle aún no está configurado en el servidor (faltan PADDLE_API_KEY y PADDLE_PRICE_ID_PRO_15H).",
          },
          { status: 500 }
        );
      }

      const txnRes = await fetch(`${getPaddleApiBaseUrl()}/transactions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${paddleKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: [{ price_id: priceId, quantity: 1 }],
          custom_data: {
            user_id: user.id,
            user_email: user.email,
          },
        }),
      });

      const txnJson = (await txnRes.json()) as {
        data?: {
          id?: string;
          checkout?: { url?: string | null };
        };
        error?: { detail?: string };
      };

      const directCheckoutUrl = txnJson.data?.checkout?.url;
      const customCheckoutBase = process.env.PADDLE_CHECKOUT_URL?.trim();
      const resolvedUrl =
        directCheckoutUrl ||
        (customCheckoutBase && txnJson.data?.id
          ? `${customCheckoutBase}${
              customCheckoutBase.includes("?") ? "&" : "?"
            }_ptxn=${encodeURIComponent(txnJson.data.id)}`
          : null);

      if (!txnRes.ok || !resolvedUrl) {
        return NextResponse.json(
          {
            error:
              txnJson.error?.detail ||
              "No fue posible generar el enlace de pago en Paddle (verifica tu Default Payment Link en Paddle).",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        provider,
        checkoutUrl: resolvedUrl,
        portalUrl:
          process.env.PADDLE_PORTAL_URL?.trim() ||
          "https://customer-portal.paddle.com",
      });
    }

    if (provider === "reveniu") {
      const base = process.env.REVENIU_CHECKOUT_URL_PRO_15H?.trim();
      if (!base) {
        return NextResponse.json(
          { error: "REVENIU_CHECKOUT_URL_PRO_15H no está configurado." },
          { status: 500 }
        );
      }
      const url = new URL(base);
      url.searchParams.set("email", user.email);
      url.searchParams.set("external_id", user.id);
      return NextResponse.json({
        provider,
        checkoutUrl: url.toString(),
        portalUrl: process.env.REVENIU_PORTAL_URL?.trim() || null,
      });
    }

    const base = process.env.LEMONSQUEEZY_CHECKOUT_URL_PRO_15H?.trim();
    if (!base) {
      return NextResponse.json(
        {
          error:
            "LEMONSQUEEZY_CHECKOUT_URL_PRO_15H no está configurado en el servidor.",
        },
        { status: 500 }
      );
    }
    const url = new URL(base);
    url.searchParams.set("checkout[email]", user.email);
    url.searchParams.set("checkout[custom][user_id]", user.id);

    return NextResponse.json({
      provider,
      checkoutUrl: url.toString(),
      portalUrl: process.env.LEMONSQUEEZY_PORTAL_URL?.trim() || null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
