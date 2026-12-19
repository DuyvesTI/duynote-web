import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb, recordings } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id: noteId } = await context.params;
    const db = await getDb();

    const rows = await db
      .select({
        id: recordings.id,
        noteId: recordings.noteId,
        sourceMode: recordings.sourceMode,
        template: recordings.template,
        durationMs: recordings.durationMs,
        transcript: recordings.transcript,
        status: recordings.status,
        sttProviderUsed: recordings.sttProviderUsed,
        llmProviderUsed: recordings.llmProviderUsed,
        createdAt: recordings.createdAt,
        updatedAt: recordings.updatedAt,
      })
      .from(recordings)
      .where(and(eq(recordings.noteId, noteId), eq(recordings.userId, user.id)))
      .orderBy(desc(recordings.createdAt))
      .limit(20);

    return NextResponse.json({ recordings: rows });
  } catch (error) {
    return handleApiError(error);
  }
}
