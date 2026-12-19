import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

const checkoutSchema = z.object({
  provider: z.enum(["reveniu", "lemonsqueezy"]),
  planId: z.enum(["pro_15h"]).optional().default("pro_15h"),
});

export async function POST(request: Request) {
  try {
    const { user } = await requireUser(request);
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Proveedor de pago inválido." },
        { status: 400 }
      );
    }

    const { provider } = parsed.data;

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
        { error: "LEMONSQUEEZY_CHECKOUT_URL_PRO_15H no está configurado." },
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
