import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, tags } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

const createTagSchema = z.object({
  name: z.string().trim().min(1).max(64),
});

export async function GET(request: Request) {
  try {
    const { user } = await requireUser(request);
    const db = await getDb();
    const list = await db
      .select()
      .from(tags)
      .where(eq(tags.userId, user.id))
      .orderBy(asc(tags.name));

    return NextResponse.json({ tags: list });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { user } = await requireUser(request);
    const body = await request.json();
    const parsed = createTagSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Nombre de etiqueta inválido." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const normalized = parsed.data.name.toLowerCase();
    const [existing] = await db
      .select()
      .from(tags)
      .where(and(eq(tags.userId, user.id), eq(tags.name, normalized)))
      .limit(1);

    if (existing) {
      return NextResponse.json({ tag: existing });
    }

    const [created] = await db
      .insert(tags)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        name: normalized,
      })
      .returning();

    return NextResponse.json({ tag: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
