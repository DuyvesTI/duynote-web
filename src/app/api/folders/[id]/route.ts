import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { folders, getDb } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

const updateFolderSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  colorHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateFolderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [updated] = await db
      .update(folders)
      .set(parsed.data)
      .where(and(eq(folders.id, id), eq(folders.userId, user.id)))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Carpeta no encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ folder: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id } = await context.params;
    const db = await getDb();

    const [deleted] = await db
      .delete(folders)
      .where(and(eq(folders.id, id), eq(folders.userId, user.id)))
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Carpeta no encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
