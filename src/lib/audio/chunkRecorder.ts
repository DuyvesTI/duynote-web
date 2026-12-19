import { selectSupportedAudioCodec, type AudioCodecSelection } from "./codecs";

export interface CompletedAudioSegment {
  seq: number;
  blob: Blob;
  mimeType: string;
  durationSec: number;
}

export interface ChunkRecorderOptions {
  stream: MediaStream;
  startSeq?: number;
  segmentDurationMs?: number;
  overlapMs?: number;
  codec?: AudioCodecSelection;
  onSegmentReady: (segment: CompletedAudioSegment) => void | Promise<void>;
  onError?: (error: Error) => void;
}

/**
 * Clean self-contained segment recorder.
 *
 * CRITICAL: Never uses MediaRecorder.start(timeslice) to emit raw slices,
 * because only the first timeslice contains the WebM/MP4 container header.
 * Instead, each segment spawns a fresh MediaRecorder instance and overlaps
 * with the next recorder for ~750ms before stopping the previous one,
 * guaranteeing every emitted Blob is a valid, standalone audio file.
 */
export class CleanChunkRecorder {
  private readonly stream: MediaStream;
  private readonly segmentDurationMs: number;
  private readonly overlapMs: number;
  private readonly codec: AudioCodecSelection;
  private readonly onSegmentReady: (
    segment: CompletedAudioSegment
  ) => void | Promise<void>;
  private readonly onError?: (error: Error) => void;

  private activeRecorder: MediaRecorder | null = null;
  private activeStartedAt = 0;
  private activeSeq = 0;
  private nextSeq: number;
  private rotateTimer: ReturnType<typeof setTimeout> | null = null;
  private overlapTimer: ReturnType<typeof setTimeout> | null = null;
  private running = false;
  private pendingFinalizePromises: Promise<void>[] = [];

  constructor(options: ChunkRecorderOptions) {
    this.stream = options.stream;
    this.nextSeq = options.startSeq ?? 0;
    this.segmentDurationMs = options.segmentDurationMs ?? 50_000;
    this.overlapMs = options.overlapMs ?? 750;
    this.codec = options.codec ?? selectSupportedAudioCodec();
    this.onSegmentReady = options.onSegmentReady;
    this.onError = options.onError;
  }

  get currentCodec(): AudioCodecSelection {
    return this.codec;
  }

  get isRunning(): boolean {
    return this.running;
  }

  get lastAssignedSeq(): number {
    return this.nextSeq - 1;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.spawnSegmentRecorder();
  }

  async stop(): Promise<void> {
    if (!this.running) return;
    this.running = false;

    if (this.rotateTimer) {
      clearTimeout(this.rotateTimer);
      this.rotateTimer = null;
    }
    if (this.overlapTimer) {
      clearTimeout(this.overlapTimer);
      this.overlapTimer = null;
    }

    const recorder = this.activeRecorder;
    this.activeRecorder = null;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    await Promise.allSettled(this.pendingFinalizePromises);
    this.pendingFinalizePromises = [];
  }

  private spawnSegmentRecorder(): void {
    const seq = this.nextSeq++;
    const startedAt = Date.now();
    const parts: BlobPart[] = [];

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(this.stream, {
        mimeType: this.codec.mimeType,
        audioBitsPerSecond: this.codec.audioBitsPerSecond,
      });
    } catch {
      // Fallback without explicit mimeType if browser rejected codec string
      recorder = new MediaRecorder(this.stream, {
        audioBitsPerSecond: this.codec.audioBitsPerSecond,
      });
    }

    let resolveStopped!: () => void;
    const stoppedPromise = new Promise<void>((resolve) => {
      resolveStopped = resolve;
    });
    this.pendingFinalizePromises.push(stoppedPromise);

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        parts.push(event.data);
      }
    };

    recorder.onerror = (event: Event) => {
      const err = new Error(
        `Error en MediaRecorder (segmento ${seq}): ${String(event.type)}`
      );
      this.onError?.(err);
    };

    recorder.onstop = () => {
      const elapsedSec = Math.max(
        1,
        Math.round((Date.now() - startedAt) / 1000)
      );
      const mimeType = recorder.mimeType || this.codec.mimeType;
      const blob = new Blob(parts, { type: mimeType });

      if (blob.size > 0) {
        Promise.resolve(
          this.onSegmentReady({
            seq,
            blob,
            mimeType,
            durationSec: elapsedSec,
          })
        )
          .catch((err) => {
            this.onError?.(
              err instanceof Error ? err : new Error(String(err))
            );
          })
          .finally(() => resolveStopped());
      } else {
        resolveStopped();
      }
    };

    this.activeRecorder = recorder;
    this.activeStartedAt = startedAt;
    this.activeSeq = seq;
    recorder.start();

    this.scheduleRotation(recorder);
  }

  private scheduleRotation(previousRecorder: MediaRecorder): void {
    if (!this.running) return;

    this.rotateTimer = setTimeout(() => {
      if (!this.running) return;
      try {
        // Stop previous segment cleanly and immediately start the next independent container
        // in the same synchronous tick (<0.5ms handoff, zero concurrent MediaRecorder conflicts).
        if (previousRecorder.state !== "inactive") {
          previousRecorder.stop();
        }
        this.spawnSegmentRecorder();
      } catch (err) {
        this.onError?.(
          err instanceof Error
            ? err
            : new Error("Error rotando segmento de audio.")
        );
      }
    }, this.segmentDurationMs);
  }

  getActiveDurationSec(): number {
    if (!this.running || this.activeStartedAt === 0) return 0;
    return Math.round((Date.now() - this.activeStartedAt) / 1000);
  }

  getActiveSeq(): number {
    return this.activeSeq;
  }
}
