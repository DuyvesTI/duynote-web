import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb, noteRevisions, notes } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string; revisionId: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id: noteId, revisionId } = await context.params;
    const db = await getDb();

    const [revision] = await db
      .select()
      .from(noteRevisions)
      .where(
        and(
          eq(noteRevisions.id, revisionId),
          eq(noteRevisions.noteId, noteId),
          eq(noteRevisions.userId, user.id)
        )
      )
      .limit(1);

    if (!revision) {
      return NextResponse.json(
        { error: "Revisión no encontrada." },
        { status: 404 }
      );
    }

    const [currentNote] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (!currentNote) {
      return NextResponse.json(
        { error: "Nota no encontrada." },
        { status: 404 }
      );
    }

    const now = new Date();
    // Save current state before restoring so undo is always non-destructive
    await db.insert(noteRevisions).values({
      id: crypto.randomUUID(),
      userId: user.id,
      noteId,
      previousTitle: currentNote.title,
      previousMarkdown: currentNote.contentMarkdown,
      proposedTitle: revision.previousTitle,
      proposedMarkdown: revision.previousMarkdown,
      source: "restore",
      createdAt: now,
    });

    const [restored] = await db
      .update(notes)
      .set({
        title: revision.previousTitle,
        contentMarkdown: revision.previousMarkdown,
        updatedAt: now,
      })
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .returning({
        id: notes.id,
        folderId: notes.folderId,
        title: notes.title,
        contentMarkdown: notes.contentMarkdown,
        isPinned: notes.isPinned,
        createdAt: notes.createdAt,
        updatedAt: notes.updatedAt,
      });

    return NextResponse.json({ note: restored });
  } catch (error) {
    return handleApiError(error);
  }
}
