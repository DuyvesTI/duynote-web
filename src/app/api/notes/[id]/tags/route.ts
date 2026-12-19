import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb, notes, noteTags, tags } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

const setTagsSchema = z.object({
  tagIds: z.array(z.string()).max(20),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id } = await context.params;
    const body = await request.json();
    const parsed = setTagsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Lista de etiquetas inválida." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [note] = await db
      .select({ id: notes.id })
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
      .limit(1);

    if (!note) {
      return NextResponse.json({ error: "Nota no encontrada." }, { status: 404 });
    }

    await db.delete(noteTags).where(eq(noteTags.noteId, note.id));

    if (parsed.data.tagIds.length > 0) {
      const ownedTags = await db
        .select({ id: tags.id })
        .from(tags)
        .where(
          and(
            eq(tags.userId, user.id),
            inArray(tags.id, parsed.data.tagIds)
          )
        );

      if (ownedTags.length > 0) {
        await db.insert(noteTags).values(
          ownedTags.map((t) => ({
            noteId: note.id,
            tagId: t.id,
          }))
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
