import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { folders, getDb, notes, noteTags, tags } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

const updateNoteSchema = z.object({
  title: z.string().max(240).optional(),
  contentMarkdown: z.string().max(500_000).optional(),
  folderId: z.string().nullable().optional(),
  isPinned: z.boolean().optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id } = await context.params;
    const db = await getDb();

    const [note] = await db
      .select({
        id: notes.id,
        userId: notes.userId,
        folderId: notes.folderId,
        title: notes.title,
        contentMarkdown: notes.contentMarkdown,
        isPinned: notes.isPinned,
        createdAt: notes.createdAt,
        updatedAt: notes.updatedAt,
      })
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
      .limit(1);

    if (!note) {
      return NextResponse.json({ error: "Nota no encontrada." }, { status: 404 });
    }

    const noteTagRows = await db
      .select({ id: tags.id, name: tags.name })
      .from(noteTags)
      .innerJoin(tags, eq(noteTags.tagId, tags.id))
      .where(and(eq(noteTags.noteId, note.id), eq(tags.userId, user.id)));

    return NextResponse.json({ note: { ...note, tags: noteTagRows } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const updates: Partial<typeof notes.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.title !== undefined) {
      updates.title = parsed.data.title.trim() || "Sin título";
    }
    if (parsed.data.contentMarkdown !== undefined) {
      updates.contentMarkdown = parsed.data.contentMarkdown;
    }
    if (parsed.data.isPinned !== undefined) {
      updates.isPinned = parsed.data.isPinned;
    }
    if (parsed.data.folderId !== undefined) {
      if (parsed.data.folderId === null) {
        updates.folderId = null;
      } else {
        const [folder] = await db
          .select({ id: folders.id })
          .from(folders)
          .where(
            and(
              eq(folders.id, parsed.data.folderId),
              eq(folders.userId, user.id)
            )
          )
          .limit(1);
        updates.folderId = folder ? folder.id : null;
      }
    }

    const [updated] = await db
      .update(notes)
      .set(updates)
      .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
      .returning({
        id: notes.id,
        userId: notes.userId,
        folderId: notes.folderId,
        title: notes.title,
        contentMarkdown: notes.contentMarkdown,
        isPinned: notes.isPinned,
        createdAt: notes.createdAt,
        updatedAt: notes.updatedAt,
      });

    if (!updated) {
      return NextResponse.json({ error: "Nota no encontrada." }, { status: 404 });
    }

    return NextResponse.json({ note: updated });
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
      .delete(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
      .returning({ id: notes.id });

    if (!deleted) {
      return NextResponse.json({ error: "Nota no encontrada." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
