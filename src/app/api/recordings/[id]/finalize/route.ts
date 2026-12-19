import crypto from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import {
  getDb,
  noteRevisions,
  notes,
  recordingChunks,
  recordings,
} from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";
import { assembleOrderedChunks } from "@/lib/ai/chunkAssembler";
import {
  buildUserPrompt,
  composeInstruction,
  extractStreamingDisplay,
  parseStreamingOutput,
  STREAMING_SYSTEM_PROMPT,
  type EnrichmentTemplate,
} from "@/lib/ai/prompts";
import { streamEnrichWithFallback } from "@/lib/ai/llmProvider";

const finalizeSchema = z.object({
  template: z
    .enum(["general", "meeting", "lecture", "cleanDictation"])
    .optional(),
  customInstruction: z.string().max(1000).optional(),
});

function formatSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireUser(request);
    const { id: recordingId } = await context.params;
    const rawBody = await request.json().catch(() => ({}));
    const parsed = finalizeSchema.safeParse(rawBody);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "Parámetros de finalización inválidos." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const db = await getDb();
    const [recording] = await db
      .select()
      .from(recordings)
      .where(and(eq(recordings.id, recordingId), eq(recordings.userId, user.id)))
      .limit(1);

    if (!recording) {
      return new Response(
        JSON.stringify({ error: "Grabación no encontrada." }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, recording.noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (!note) {
      return new Response(
        JSON.stringify({ error: "Nota asociada no encontrada." }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const chunkRows = await db
      .select({
        seq: recordingChunks.seq,
        transcriptText: recordingChunks.transcriptText,
      })
      .from(recordingChunks)
      .where(
        and(
          eq(recordingChunks.recordingId, recordingId),
          eq(recordingChunks.userId, user.id)
        )
      )
      .orderBy(asc(recordingChunks.seq));

    const transcript =
      assembleOrderedChunks(chunkRows) || recording.transcript?.trim() || "";

    if (!transcript) {
      return new Response(
        JSON.stringify({
          error:
            "Aún no hay texto transcrito para esta grabación. Espera a que se suban los segmentos.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const template = (parsed.data.template ??
      recording.template ??
      "meeting") as EnrichmentTemplate;

    await db
      .update(recordings)
      .set({
        transcript,
        template,
        status: "enriching",
        updatedAt: new Date(),
      })
      .where(eq(recordings.id, recordingId));

    const effectiveInstruction = composeInstruction({
      template,
      customInstruction: parsed.data.customInstruction,
    });

    const userPrompt = buildUserPrompt({
      existingTitle: note.title,
      existingMarkdown: note.contentMarkdown,
      transcript,
      customInstruction: effectiveInstruction,
    });

    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let rawBuffer = "";
        let selectedProvider = "LLM";
        let isClosed = false;

        const safeClose = () => {
          if (isClosed) return;
          isClosed = true;
          try {
            controller.close();
          } catch {
            // Stream already closed or aborted by client
          }
        };

        const emit = (event: string, payload: unknown) => {
          if (isClosed) return;
          try {
            controller.enqueue(encoder.encode(formatSseEvent(event, payload)));
          } catch {
            isClosed = true;
          }
        };

        const combinedSignal =
          typeof AbortSignal.any === "function"
            ? AbortSignal.any([request.signal, AbortSignal.timeout(90_000)])
            : request.signal;

        try {
          emit("stage", {
            message: "Ensamblando transcripción e iniciando redacción IA...",
          });

          for await (const delta of streamEnrichWithFallback({
            systemPrompt: STREAMING_SYSTEM_PROMPT,
            userPrompt,
            transcript,
            existingTitle: note.title,
            existingMarkdown: note.contentMarkdown,
            template,
            onProviderSelected: (label) => {
              selectedProvider = label;
            },
            onStage: (message) => emit("stage", { message }),
            signal: combinedSignal,
          })) {
            rawBuffer += delta;
            const display = extractStreamingDisplay({
              rawBuffer,
              existingTitle: note.title,
            });
            emit("delta", {
              visibleMarkdown: display.visibleMarkdown,
              extractedTitle: display.extractedTitle,
            });
          }

          const finalResult = parseStreamingOutput({
            rawBuffer,
            fallbackTranscript: transcript,
            fallbackTitle: note.title,
            sttProviderLabel: recording.sttProviderUsed ?? "STT",
            llmProviderLabel: selectedProvider,
          });

          const revisionId = crypto.randomUUID();
          const now = new Date();

          await db.insert(noteRevisions).values({
            id: revisionId,
            userId: user.id,
            noteId: note.id,
            recordingId: recording.id,
            previousTitle: note.title,
            previousMarkdown: note.contentMarkdown,
            proposedTitle: finalResult.suggestedTitle,
            proposedMarkdown: finalResult.enrichedMarkdown,
            transcriptSnapshot: finalResult.transcript,
            source: "ai_enrichment",
            createdAt: now,
          });

          const [updatedNote] = await db
            .update(notes)
            .set({
              title: finalResult.suggestedTitle,
              contentMarkdown: finalResult.enrichedMarkdown,
              updatedAt: now,
            })
            .where(and(eq(notes.id, note.id), eq(notes.userId, user.id)))
            .returning({
              id: notes.id,
              folderId: notes.folderId,
              title: notes.title,
              contentMarkdown: notes.contentMarkdown,
              isPinned: notes.isPinned,
              createdAt: notes.createdAt,
              updatedAt: notes.updatedAt,
            });

          await db
            .update(recordings)
            .set({
              status: "completed",
              transcript: finalResult.transcript,
              llmProviderUsed: selectedProvider,
              errorMessage: null,
              updatedAt: now,
            })
            .where(eq(recordings.id, recording.id));

          emit("done", {
            note: updatedNote,
            revisionId,
            transcript: finalResult.transcript,
            actionItems: finalResult.actionItems,
            llmProvider: selectedProvider,
          });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : "Error generando la minuta IA.";
          await db
            .update(recordings)
            .set({
              status: "error",
              errorMessage: message,
              updatedAt: new Date(),
            })
            .where(eq(recordings.id, recording.id));
          emit("error", { message });
        } finally {
          safeClose();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
