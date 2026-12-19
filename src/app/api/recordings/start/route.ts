import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, notes, recordings } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";
import { getUserQuotaStatus } from "@/lib/billing/quotaGuard";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimiter";

const startSchema = z.object({
  noteId: z.string().min(1),
  sourceMode: z.enum(["mic", "mic_tab"]).optional().default("mic"),
  mimeType: z.string().max(64).optional().default("audio/webm;codecs=opus"),
  template: z
    .enum(["general", "meeting", "lecture", "cleanDictation"])
    .optional()
    .default("meeting"),
});

export async function POST(request: Request) {
  try {
    const { user, subscription } = await requireUser(request);
    const rl = checkRateLimit(`rec:start:${user.id}:${getClientIp(request)}`, {
      limit: 20,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Demasiadas solicitudes de grabación. Espera unos segundos." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }
    const body = await request.json();
    const parsed = startSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Payload inválido." },
        { status: 400 }
      );
    }

    const quota = await getUserQuotaStatus(user.id, subscription);
    if (!quota.canStartNewRecording) {
      return NextResponse.json(
        {
          error:
            "Alcanzaste el 100% de tus minutos mensuales. Mejora a DuyNote Pro 15h para iniciar nuevas grabaciones.",
          code: "QUOTA_EXCEEDED",
          quota,
        },
        { status: 402 }
      );
    }

    const db = await getDb();
    const [note] = await db
      .select({ id: notes.id })
      .from(notes)
      .where(and(eq(notes.id, parsed.data.noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (!note) {
      return NextResponse.json(
        { error: "Nota no encontrada." },
        { status: 404 }
      );
    }

    const now = new Date();
    const [created] = await db
      .insert(recordings)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        noteId: note.id,
        mimeType: parsed.data.mimeType,
        sourceMode: parsed.data.sourceMode,
        template: parsed.data.template,
        status: "recording",
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json(
      {
        recordingId: created.id,
        maxSegmentSeconds: 50,
        overlapMs: 750,
        quota,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
