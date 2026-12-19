import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { getDb, recordingChunks, recordings } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id: recordingId } = await context.params;
    const db = await getDb();

    const [recording] = await db
      .select()
      .from(recordings)
      .where(and(eq(recordings.id, recordingId), eq(recordings.userId, user.id)))
      .limit(1);

    if (!recording) {
      return NextResponse.json(
        { error: "Grabación no encontrada." },
        { status: 404 }
      );
    }

    const chunks = await db
      .select({
        id: recordingChunks.id,
        seq: recordingChunks.seq,
        durationSec: recordingChunks.durationSec,
        status: recordingChunks.status,
        transcriptText: recordingChunks.transcriptText,
        s3DeletedAt: recordingChunks.s3DeletedAt,
        errorMessage: recordingChunks.errorMessage,
        createdAt: recordingChunks.createdAt,
      })
      .from(recordingChunks)
      .where(
        and(
          eq(recordingChunks.recordingId, recordingId),
          eq(recordingChunks.userId, user.id)
        )
      )
      .orderBy(asc(recordingChunks.seq));

    const lastSeq = chunks.length > 0 ? chunks[chunks.length - 1].seq : -1;

    return NextResponse.json({
      recording,
      chunks,
      nextSeq: lastSeq + 1,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
