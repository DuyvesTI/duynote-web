export type LocalChunkStatus = "queued" | "uploading" | "transcribed" | "failed";

export interface QueuedAudioChunk {
  id: string;
  recordingId: string;
  noteId: string;
  seq: number;
  mimeType: string;
  durationSec: number;
  blob: Blob | null;
  status: LocalChunkStatus;
  attempts: number;
  lastError?: string;
  transcriptText?: string;
  createdAt: number;
  updatedAt: number;
}

const DB_NAME = "duynote_audio_queue_v1";
const STORE_NAME = "chunks";
const DB_VERSION = 1;

function openQueueDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB no está disponible en este entorno."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("recordingId", "recordingId", { unique: false });
        store.createIndex("status", "status", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Error abriendo IndexedDB."));
  });
}

function txRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Error en transacción IndexedDB."));
  });
}

export async function saveChunkToIndexedDb(
  chunk: Omit<QueuedAudioChunk, "id" | "status" | "attempts" | "createdAt" | "updatedAt">
): Promise<QueuedAudioChunk> {
  const db = await openQueueDb();
  const now = Date.now();
  const record: QueuedAudioChunk = {
    ...chunk,
    id: `${chunk.recordingId}:${chunk.seq}`,
    status: "queued",
    attempts: 0,
    createdAt: now,
    updatedAt: now,
  };
  const tx = db.transaction(STORE_NAME, "readwrite");
  await txRequest(tx.objectStore(STORE_NAME).put(record));
  db.close();
  return record;
}

export async function updateChunkInIndexedDb(
  id: string,
  patch: Partial<QueuedAudioChunk>
): Promise<QueuedAudioChunk | null> {
  const db = await openQueueDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const existing = (await txRequest(store.get(id))) as
    | QueuedAudioChunk
    | undefined;
  if (!existing) {
    db.close();
    return null;
  }
  const updated: QueuedAudioChunk = {
    ...existing,
    ...patch,
    updatedAt: Date.now(),
  };
  await txRequest(store.put(updated));
  db.close();
  return updated;
}

export async function listChunksForRecording(
  recordingId: string
): Promise<QueuedAudioChunk[]> {
  const db = await openQueueDb();
  const tx = db.transaction(STORE_NAME, "readonly");
  const index = tx.objectStore(STORE_NAME).index("recordingId");
  const rows = (await txRequest(index.getAll(recordingId))) as QueuedAudioChunk[];
  db.close();
  return rows.sort((a, b) => a.seq - b.seq);
}

export async function listPendingChunks(): Promise<QueuedAudioChunk[]> {
  const db = await openQueueDb();
  const tx = db.transaction(STORE_NAME, "readonly");
  const rows = (await txRequest(tx.objectStore(STORE_NAME).getAll())) as QueuedAudioChunk[];
  db.close();
  return rows
    .filter((r) => r.status === "queued" || r.status === "failed")
    .sort((a, b) => a.createdAt - b.createdAt);
}

export async function clearRecordingChunks(recordingId: string): Promise<void> {
  const db = await openQueueDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const index = store.index("recordingId");
  const rows = (await txRequest(index.getAll(recordingId))) as QueuedAudioChunk[];
  for (const row of rows) {
    await txRequest(store.delete(row.id));
  }
  db.close();
}

export interface ChunkUploaderCallbacks {
  onStatusChange?: (chunks: QueuedAudioChunk[]) => void;
  onChunkTranscribed?: (chunk: QueuedAudioChunk) => void;
}

/**
 * Uploads queued chunks from IndexedDB directly to S3 via Presigned PUT URL,
 * then triggers /chunk-done. Retries with exponential backoff and auto-resumes
 * on `window.online`.
 */
export class ResilientChunkUploadQueue {
  private activeFlushPromise: Promise<void> | null = null;
  private disposed = false;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly maxAutoAttempts = 5;
  private readonly callbacks: ChunkUploaderCallbacks;
  private readonly handleOnline: () => void;

  constructor(callbacks: ChunkUploaderCallbacks = {}) {
    this.callbacks = callbacks;
    this.handleOnline = () => {
      void this.flush();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("online", this.handleOnline);
    }
  }

  dispose(): void {
    this.disposed = true;
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("online", this.handleOnline);
    }
  }

  async enqueueAndFlush(input: {
    recordingId: string;
    noteId: string;
    seq: number;
    mimeType: string;
    durationSec: number;
    blob: Blob;
  }): Promise<void> {
    await saveChunkToIndexedDb(input);
    const updatedList = await listChunksForRecording(input.recordingId);
    this.callbacks.onStatusChange?.(updatedList);
    void this.flush(input.recordingId);
  }

  async flush(recordingIdFilter?: string): Promise<void> {
    if (this.disposed) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) return;

    // Wait for any in-flight flush to finish instead of returning early
    if (this.activeFlushPromise) {
      await this.activeFlushPromise;
      if (this.disposed) return;
    }

    const run = this.runFlushPass(recordingIdFilter);
    this.activeFlushPromise = run;
    try {
      await run;
    } finally {
      if (this.activeFlushPromise === run) {
        this.activeFlushPromise = null;
      }
    }

    // Re-check once in case a new final segment was enqueued while the pass was running
    if (!this.disposed) {
      const remaining = await listPendingChunks();
      const stillQueued = remaining.filter(
        (c) =>
          c.status === "queued" &&
          c.attempts < this.maxAutoAttempts &&
          (!recordingIdFilter || c.recordingId === recordingIdFilter)
      );
      if (stillQueued.length > 0) {
        await this.flush(recordingIdFilter);
      }
    }
  }

  private async runFlushPass(recordingIdFilter?: string): Promise<void> {
    let shouldScheduleRetry = false;
    let minBackoffMs = 2000;

    try {
      const pending = await listPendingChunks();
      const targets = recordingIdFilter
        ? pending.filter((c) => c.recordingId === recordingIdFilter)
        : pending;

      for (const chunk of targets) {
        if (this.disposed) break;
        if (chunk.attempts >= this.maxAutoAttempts) continue;
        if (!chunk.blob) {
          await updateChunkInIndexedDb(chunk.id, {
            status: "failed",
            lastError: "Blob de audio faltante en IndexedDB.",
          });
          continue;
        }

        await updateChunkInIndexedDb(chunk.id, {
          status: "uploading",
          attempts: chunk.attempts + 1,
          lastError: undefined,
        });
        this.callbacks.onStatusChange?.(
          await listChunksForRecording(chunk.recordingId)
        );

        try {
          // 1. Request Presigned S3 PUT URL (never send audio bytes through Next.js API)
          const urlRes = await fetch(
            `/api/recordings/${chunk.recordingId}/chunk-url`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                seq: chunk.seq,
                mimeType: chunk.mimeType,
                durationSec: chunk.durationSec,
                byteSize: chunk.blob.size,
              }),
            }
          );

          if (!urlRes.ok) {
            const errBody = (await urlRes.json().catch(() => ({}))) as {
              error?: string;
            };
            throw new Error(
              errBody.error || `Error solicitando URL S3 (${urlRes.status})`
            );
          }

          const { uploadUrl, s3Key } = (await urlRes.json()) as {
            uploadUrl: string;
            s3Key: string;
          };

          // 2. Direct PUT to S3 (or local_tmp dev endpoint)
          const putRes = await fetch(uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": chunk.mimeType },
            body: chunk.blob,
          });
          if (!putRes.ok) {
            throw new Error(`Error subiendo audio a S3 (${putRes.status})`);
          }

          // 3. Notify backend to transcribe + update usage_ledger + DeleteObject from S3
          const doneRes = await fetch(
            `/api/recordings/${chunk.recordingId}/chunk-done`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                seq: chunk.seq,
                s3Key,
                durationSec: chunk.durationSec,
                mimeType: chunk.mimeType,
              }),
            }
          );

          if (!doneRes.ok) {
            const errBody = (await doneRes.json().catch(() => ({}))) as {
              error?: string;
            };
            throw new Error(
              errBody.error || `Error transcribiendo chunk (${doneRes.status})`
            );
          }

          const doneData = (await doneRes.json()) as {
            transcriptText?: string;
          };

          // Release binary blob after confirmed transcription to keep mobile storage small
          const completed = await updateChunkInIndexedDb(chunk.id, {
            status: "transcribed",
            blob: null,
            transcriptText: doneData.transcriptText ?? "",
            lastError: undefined,
          });

          if (completed) {
            this.callbacks.onChunkTranscribed?.(completed);
          }
          this.callbacks.onStatusChange?.(
            await listChunksForRecording(chunk.recordingId)
          );
        } catch (err) {
          const nextAttempt = chunk.attempts + 1;
          await updateChunkInIndexedDb(chunk.id, {
            status: "failed",
            lastError:
              err instanceof Error ? err.message : "Error de subida/red.",
          });
          this.callbacks.onStatusChange?.(
            await listChunksForRecording(chunk.recordingId)
          );

          if (nextAttempt < this.maxAutoAttempts) {
            shouldScheduleRetry = true;
            const backoff = Math.min(30_000, 1000 * Math.pow(2, nextAttempt));
            minBackoffMs = Math.min(minBackoffMs, backoff);
          }
        }
      }
    } finally {
      if (shouldScheduleRetry && !this.disposed) {
        if (this.retryTimer) clearTimeout(this.retryTimer);
        this.retryTimer = setTimeout(() => {
          void this.flush(recordingIdFilter);
        }, minBackoffMs);
      }
    }
  }

  async retryFailed(recordingId: string): Promise<void> {
    const chunks = await listChunksForRecording(recordingId);
    for (const chunk of chunks) {
      if (chunk.status === "failed") {
        await updateChunkInIndexedDb(chunk.id, {
          status: "queued",
          attempts: 0,
          lastError: undefined,
        });
      }
    }
    this.callbacks.onStatusChange?.(await listChunksForRecording(recordingId));
    await this.flush(recordingId);
  }
}
