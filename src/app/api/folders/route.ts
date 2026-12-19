import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { folders, getDb } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

const createFolderSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio.").max(120),
  colorHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color hexadecimal inválido.")
    .optional()
    .default("#3B82F6"),
});

export async function GET(request: Request) {
  try {
    const { user } = await requireUser(request);
    const db = await getDb();
    const list = await db
      .select()
      .from(folders)
      .where(eq(folders.userId, user.id))
      .orderBy(asc(folders.createdAt));

    return NextResponse.json({ folders: list });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { user } = await requireUser(request);
    const body = await request.json();
    const parsed = createFolderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [created] = await db
      .insert(folders)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        name: parsed.data.name,
        colorHex: parsed.data.colorHex,
      })
      .returning();

    return NextResponse.json({ folder: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
