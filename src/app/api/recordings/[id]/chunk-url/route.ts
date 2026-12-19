import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, recordingChunks, recordings } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";
import { getUserQuotaStatus } from "@/lib/billing/quotaGuard";
import { buildChunkS3Key, createPresignedChunkPutUrl } from "@/lib/storage/s3";

const chunkUrlSchema = z.object({
  seq: z.number().int().min(0).max(10000),
  mimeType: z.string().min(3).max(64),
  durationSec: z.number().int().min(1).max(300).optional().default(50),
  byteSize: z.number().int().min(0).max(50 * 1024 * 1024).optional().default(0),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user, subscription } = await requireUser(request);
    const { id: recordingId } = await context.params;
    const body = await request.json();
    const parsed = chunkUrlSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos de chunk inválidos." },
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

    // Active recordings are allowed up to quota + graceSeconds so meetings are never cut abruptly
    const quota = await getUserQuotaStatus(user.id, subscription);
    if (!quota.canContinueActiveRecording) {
      return NextResponse.json(
        {
          error:
            "Se superó el límite mensual incluyendo el margen de gracia. Finaliza la grabación para generar tu minuta.",
          code: "QUOTA_GRACE_EXCEEDED",
          quota,
        },
        { status: 402 }
      );
    }

    const s3Key = buildChunkS3Key({
      userId: user.id,
      recordingId,
      seq: parsed.data.seq,
      mimeType: parsed.data.mimeType,
    });

    const [existing] = await db
      .select()
      .from(recordingChunks)
      .where(
        and(
          eq(recordingChunks.recordingId, recordingId),
          eq(recordingChunks.seq, parsed.data.seq)
        )
      )
      .limit(1);

    let chunkId: string;
    if (existing) {
      chunkId = existing.id;
      await db
        .update(recordingChunks)
        .set({
          s3Key,
          mimeType: parsed.data.mimeType,
          durationSec: parsed.data.durationSec,
          byteSize: parsed.data.byteSize,
        })
        .where(eq(recordingChunks.id, existing.id));
    } else {
      chunkId = crypto.randomUUID();
      await db.insert(recordingChunks).values({
        id: chunkId,
        recordingId,
        userId: user.id,
        seq: parsed.data.seq,
        s3Key,
        mimeType: parsed.data.mimeType,
        durationSec: parsed.data.durationSec,
        byteSize: parsed.data.byteSize,
        status: "presigned",
      });
    }

    const signed = await createPresignedChunkPutUrl({
      s3Key,
      mimeType: parsed.data.mimeType,
      expiresInSeconds: 300,
    });

    return NextResponse.json({
      chunkId,
      s3Key,
      uploadUrl: signed.uploadUrl,
      expiresIn: signed.expiresIn,
      storageMode: signed.storageMode,
      quota,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
