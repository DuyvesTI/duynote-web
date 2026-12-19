import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import {
  getDb,
  recordingChunks,
  recordings,
  usageLedger,
} from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";
import { deleteChunkObject, getChunkObject } from "@/lib/storage/s3";
import { extractTailContextWords } from "@/lib/ai/chunkAssembler";
import { transcribeWithFallback } from "@/lib/ai/sttProvider";
import { extensionForMimeType } from "@/lib/audio/codecs";

const chunkDoneSchema = z.object({
  seq: z.number().int().min(0).max(10000),
  s3Key: z.string().min(1),
  durationSec: z.number().int().min(1).max(300).optional().default(50),
  mimeType: z.string().min(3).max(64).optional().default("audio/webm;codecs=opus"),
  language: z.string().max(16).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user, subscription } = await requireUser(request);
    const { id: recordingId } = await context.params;
    const body = await request.json();
    const parsed = chunkDoneSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Payload inválido." },
        { status: 400 }
      );
    }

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

    const [chunk] = await db
      .select()
      .from(recordingChunks)
      .where(
        and(
          eq(recordingChunks.recordingId, recordingId),
          eq(recordingChunks.seq, parsed.data.seq),
          eq(recordingChunks.userId, user.id)
        )
      )
      .limit(1);

    if (!chunk) {
      return NextResponse.json(
        { error: "Chunk no registrado. Solicita chunk-url primero." },
        { status: 404 }
      );
    }

    // Strict idempotency: never transcribe or bill the same chunk twice
    if (chunk.status === "transcribed" || chunk.status === "deleted_from_s3") {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        chunkId: chunk.id,
        seq: chunk.seq,
        transcriptText: chunk.transcriptText ?? "",
      });
    }

    // Security check: ensure s3Key matches the key minted for this user & recording
    if (chunk.s3Key !== parsed.data.s3Key) {
      return NextResponse.json(
        { error: "s3Key no coincide con el chunk registrado." },
        { status: 403 }
      );
    }

    // Fetch last ~25 words from seq - 1 for Whisper continuity prompt
    let promptContext: string | undefined;
    if (parsed.data.seq > 0) {
      const [prevChunk] = await db
        .select({ transcriptText: recordingChunks.transcriptText })
        .from(recordingChunks)
        .where(
          and(
            eq(recordingChunks.recordingId, recordingId),
            eq(recordingChunks.seq, parsed.data.seq - 1),
            eq(recordingChunks.userId, user.id)
          )
        )
        .limit(1);
      promptContext = extractTailContextWords(prevChunk?.transcriptText, 25);
    }

    const audioBuffer = await getChunkObject(chunk.s3Key);
    const ext = extensionForMimeType(chunk.mimeType);

    let sttResult: { text: string; providerLabel: string; durationSec?: number };
    try {
      sttResult = await transcribeWithFallback({
        audioBuffer,
        mimeType: chunk.mimeType,
        fileName: `chunk-${chunk.seq}.${ext}`,
        prompt: promptContext,
        language: parsed.data.language ?? "es",
      });
    } catch (sttError) {
      await db
        .update(recordingChunks)
        .set({
          status: "error",
          errorMessage:
            sttError instanceof Error ? sttError.message : "Error de STT.",
        })
        .where(eq(recordingChunks.id, chunk.id));
      throw sttError;
    }

    // Delete S3 object IMMEDIATELY after transcription succeeds
    let s3DeletedAt: Date | null = null;
    try {
      await deleteChunkObject(chunk.s3Key);
      s3DeletedAt = new Date();
    } catch {
      // S3 24h Lifecycle Rule acts as safety net if immediate DeleteObject fails
    }

    const effectiveDurationSec = Math.max(
      1,
      Math.min(
        300,
        sttResult.durationSec ??
          parsed.data.durationSec ??
          chunk.durationSec ??
          50
      )
    );

    await db
      .update(recordingChunks)
      .set({
        status: s3DeletedAt ? "deleted_from_s3" : "transcribed",
        transcriptText: sttResult.text,
        durationSec: effectiveDurationSec,
        s3DeletedAt,
        errorMessage: null,
      })
      .where(eq(recordingChunks.id, chunk.id));

    // Append immutable usage entry (chunkId unique constraint prevents double-billing)
    await db
      .insert(usageLedger)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        recordingId,
        chunkId: chunk.id,
        secondsConsumed: effectiveDurationSec,
        periodStart: subscription.currentPeriodStart,
        reason: "stt_chunk",
      })
      .onConflictDoNothing({ target: usageLedger.chunkId });

    // Recompute recording total duration & provider
    const [sumRow] = await db
      .select({
        totalSec: sql<number>`coalesce(sum(${recordingChunks.durationSec}), 0)::int`,
      })
      .from(recordingChunks)
      .where(eq(recordingChunks.recordingId, recordingId));

    await db
      .update(recordings)
      .set({
        durationMs: Number(sumRow?.totalSec ?? effectiveDurationSec) * 1000,
        sttProviderUsed: sttResult.providerLabel,
        status: "transcribing",
        updatedAt: new Date(),
      })
      .where(eq(recordings.id, recordingId));

    return NextResponse.json({
      ok: true,
      chunkId: chunk.id,
      seq: chunk.seq,
      transcriptText: sttResult.text,
      sttProvider: sttResult.providerLabel,
      s3Deleted: Boolean(s3DeletedAt),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
