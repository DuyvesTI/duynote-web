import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CleanChunkRecorder } from "@/lib/audio/chunkRecorder";

class FakeMediaRecorder {
  state: "inactive" | "recording" = "inactive";
  mimeType: string;
  ondataavailable: ((e: BlobEvent) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: ((e: Event) => void) | null = null;

  constructor(_stream: MediaStream, opts?: { mimeType?: string }) {
    this.mimeType = opts?.mimeType ?? "audio/webm;codecs=opus";
  }

  start() {
    this.state = "recording";
  }

  stop() {
    if (this.state === "inactive") return;
    this.state = "inactive";
    this.ondataavailable?.({
      data: new Blob(["fake-audio-bytes"], { type: this.mimeType }),
    } as BlobEvent);
    this.onstop?.();
  }
}

describe("CleanChunkRecorder multi-minute continuous rotation", () => {
  const originalMediaRecorder = globalThis.MediaRecorder;

  beforeEach(() => {
    vi.useFakeTimers();
    (globalThis as unknown as { MediaRecorder: unknown }).MediaRecorder =
      FakeMediaRecorder;
  });

  afterEach(() => {
    vi.useRealTimers();
    (globalThis as unknown as { MediaRecorder: unknown }).MediaRecorder =
      originalMediaRecorder;
  });

  it("rotates cleanly past 1 minute across multiple segments until stop() is called", async () => {
    const emittedSeqs: number[] = [];
    const recorder = new CleanChunkRecorder({
      stream: {} as MediaStream,
      segmentDurationMs: 50_000,
      onSegmentReady: (seg) => {
        emittedSeqs.push(seg.seq);
      },
    });

    recorder.start();

    // Simulate 3 minutes and 10 seconds of continuous recording
    await vi.advanceTimersByTimeAsync(190_000);
    expect(recorder.isRunning).toBe(true);
    expect(emittedSeqs).toEqual([0, 1, 2]);

    await recorder.stop();
    expect(recorder.isRunning).toBe(false);
    expect(emittedSeqs).toEqual([0, 1, 2, 3]);
  });
});
