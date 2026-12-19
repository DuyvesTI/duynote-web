import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb, noteRevisions } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id: noteId } = await context.params;
    const db = await getDb();

    const revisions = await db
      .select()
      .from(noteRevisions)
      .where(
        and(eq(noteRevisions.noteId, noteId), eq(noteRevisions.userId, user.id))
      )
      .orderBy(desc(noteRevisions.createdAt))
      .limit(20);

    return NextResponse.json({ revisions });
  } catch (error) {
    return handleApiError(error);
  }
}
