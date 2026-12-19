"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CloudUpload,
  Loader2,
  Mic,
  MonitorSpeaker,
  Moon,
  Play,
  RefreshCw,
  Sparkles,
  Square,
  WifiOff,
} from "lucide-react";
import { selectSupportedAudioCodec } from "@/lib/audio/codecs";
import {
  createTabMicMixer,
  type CaptureSourceMode,
  type MixedCaptureSession,
} from "@/lib/audio/tabMicMixer";
import { CleanChunkRecorder } from "@/lib/audio/chunkRecorder";
import {
  listChunksForRecording,
  ResilientChunkUploadQueue,
  type QueuedAudioChunk,
} from "@/lib/audio/indexedDbQueue";
import { ScreenWakeLockManager } from "@/lib/audio/wakeLock";

export type TemplateChoice =
  | "general"
  | "meeting"
  | "lecture"
  | "cleanDictation";

export interface AudioCaptureBarProps {
  noteId: string;
  template: TemplateChoice;
  onTemplateChange: (t: TemplateChoice) => void;
  onFinalizeRequest?: (recordingId: string, template: TemplateChoice) => void;
  onLiveTranscriptChunk?: (seq: number, text: string) => void;
  isFinalizing?: boolean;
  onQuotaRefresh?: () => void;
}

const TEMPLATE_OPTIONS: Array<{ id: TemplateChoice; label: string }> = [
  { id: "meeting", label: "Reunión" },
  { id: "general", label: "General" },
  { id: "lecture", label: "Clase" },
  { id: "cleanDictation", label: "Dictado limpio" },
];

function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AudioCaptureBar({
  noteId,
  template,
  onTemplateChange,
  onFinalizeRequest,
  onLiveTranscriptChunk,
  isFinalizing = false,
  onQuotaRefresh,
}: AudioCaptureBarProps) {
  const [sourceMode, setSourceMode] = useState<CaptureSourceMode>("mic");
  const [status, setStatus] = useState<
    "idle" | "starting" | "recording" | "interrupted" | "stopping"
  >("idle");
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [chunks, setChunks] = useState<QueuedAudioChunk[]>([]);
  const [dimScreen, setDimScreen] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [canCaptureTab, setCanCaptureTab] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mixerRef = useRef<MixedCaptureSession | null>(null);
  const recorderRef = useRef<CleanChunkRecorder | null>(null);
  const queueRef = useRef<ResilientChunkUploadQueue | null>(null);
  const wakeLockRef = useRef<ScreenWakeLockManager | null>(null);
  const nextSeqRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const sessionStartedAtRef = useRef<number>(0);
  const accumulatedSecRef = useRef<number>(0);

  const onQuotaRefreshRef = useRef(onQuotaRefresh);
  const onLiveTranscriptChunkRef = useRef(onLiveTranscriptChunk);
  const onFinalizeRequestRef = useRef(onFinalizeRequest);

  useEffect(() => {
    onQuotaRefreshRef.current = onQuotaRefresh;
    onLiveTranscriptChunkRef.current = onLiveTranscriptChunk;
    onFinalizeRequestRef.current = onFinalizeRequest;
  }, [onQuotaRefresh, onLiveTranscriptChunk, onFinalizeRequest]);

  useEffect(() => {
    setIsOffline(typeof navigator !== "undefined" ? !navigator.onLine : false);
    const hasDisplayMedia =
      typeof navigator !== "undefined" &&
      typeof navigator.mediaDevices?.getDisplayMedia === "function";
    setCanCaptureTab(hasDisplayMedia);
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);

    wakeLockRef.current = new ScreenWakeLockManager();
    queueRef.current = new ResilientChunkUploadQueue({
      onStatusChange: (updated) => setChunks(updated),
      onChunkTranscribed: (chunk) => {
        if (chunk.transcriptText) {
          onLiveTranscriptChunkRef.current?.(chunk.seq, chunk.transcriptText);
        }
        onQuotaRefreshRef.current?.();
      },
    });

    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      queueRef.current?.dispose();
      void wakeLockRef.current?.release();
      if (timerRef.current) clearInterval(timerRef.current);
      if (meterRafRef.current) cancelAnimationFrame(meterRafRef.current);
    };
  }, []);

  const stopHardwareOnly = useCallback(async () => {
    if (sessionStartedAtRef.current > 0) {
      accumulatedSecRef.current += Math.floor(
        (Date.now() - sessionStartedAtRef.current) / 1000
      );
      sessionStartedAtRef.current = 0;
      setElapsedSec(accumulatedSecRef.current);
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (meterRafRef.current) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    setVoiceLevel(0);

    if (recorderRef.current) {
      await recorderRef.current.stop();
      nextSeqRef.current = recorderRef.current.lastAssignedSeq + 1;
      recorderRef.current = null;
    }
    if (mixerRef.current) {
      await mixerRef.current.cleanup();
      mixerRef.current = null;
    }
    await wakeLockRef.current?.release();
    setWakeLocked(false);
    setDimScreen(false);
  }, []);

  const startCaptureSession = useCallback(
    async (resumeExistingId?: string) => {
      setErrorMessage(null);
      setStatus("starting");
      const codec = selectSupportedAudioCodec();

      try {
        let activeRecId = resumeExistingId ?? null;
        let startSeq = nextSeqRef.current;

        if (!activeRecId) {
          const startRes = await fetch("/api/recordings/start", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              noteId,
              sourceMode,
              mimeType: codec.mimeType,
              template,
            }),
          });
          const startData = (await startRes.json()) as {
            recordingId?: string;
            error?: string;
          };
          if (!startRes.ok || !startData.recordingId) {
            throw new Error(
              startData.error ?? "No se pudo iniciar la grabación."
            );
          }
          activeRecId = startData.recordingId;
          setRecordingId(activeRecId);
          setChunks([]);
          accumulatedSecRef.current = 0;
          setElapsedSec(0);
          startSeq = 0;
          nextSeqRef.current = 0;
        } else {
          // Query server to ensure nextSeq never collides on resume
          const stateRes = await fetch(`/api/recordings/${activeRecId}`);
          if (stateRes.ok) {
            const stateData = (await stateRes.json()) as { nextSeq?: number };
            if (typeof stateData.nextSeq === "number") {
              startSeq = Math.max(startSeq, stateData.nextSeq);
              nextSeqRef.current = startSeq;
            }
          }
        }

        const mixer = await createTabMicMixer({
          mode: sourceMode,
          onInterrupted: (reason) => {
            setErrorMessage(reason);
            void stopHardwareOnly().then(() => {
              setStatus("interrupted");
            });
          },
        });
        mixerRef.current = mixer;

        const targetRecId = activeRecId;
        const recorder = new CleanChunkRecorder({
          stream: mixer.mixedStream,
          startSeq,
          segmentDurationMs: 50_000,
          overlapMs: 750,
          codec,
          onSegmentReady: async (segment) => {
            await queueRef.current?.enqueueAndFlush({
              recordingId: targetRecId,
              noteId,
              seq: segment.seq,
              mimeType: segment.mimeType,
              durationSec: segment.durationSec,
              blob: segment.blob,
            });
          },
          onError: (err) => setErrorMessage(err.message),
        });
        recorderRef.current = recorder;
        recorder.start();

        const locked = (await wakeLockRef.current?.acquire()) ?? false;
        setWakeLocked(locked);
        setStatus("recording");

        sessionStartedAtRef.current = Date.now();
        timerRef.current = setInterval(() => {
          const total =
            accumulatedSecRef.current +
            Math.floor((Date.now() - sessionStartedAtRef.current) / 1000);
          setElapsedSec(total);
        }, 500);

        const updateMeter = () => {
          if (mixerRef.current) {
            setVoiceLevel(mixerRef.current.getVoiceLevel());
            meterRafRef.current = requestAnimationFrame(updateMeter);
          }
        };
        meterRafRef.current = requestAnimationFrame(updateMeter);
      } catch (err) {
        await stopHardwareOnly();
        setStatus(resumeExistingId ? "interrupted" : "idle");
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Error al iniciar la captura de audio."
        );
      }
    },
    [noteId, sourceMode, template, stopHardwareOnly]
  );

  const handleStopAndFinalize = async () => {
    const activeId = recordingId;
    setStatus("stopping");
    await stopHardwareOnly();
    setStatus("idle");

    if (activeId) {
      await queueRef.current?.flush(activeId);
      const currentChunks = await listChunksForRecording(activeId);
      setChunks(currentChunks);
      if (onFinalizeRequestRef.current) {
        onFinalizeRequestRef.current(activeId, template);
      }
    }
  };

  const transcribedCount = chunks.filter((c) => c.status === "transcribed").length;
  const pendingCount = chunks.filter(
    (c) => c.status === "queued" || c.status === "uploading"
  ).length;
  const failedCount = chunks.filter((c) => c.status === "failed").length;

  const bar1 = Math.max(6, Math.round(8 + voiceLevel * 16));
  const bar2 = Math.max(6, Math.round(10 + voiceLevel * 20));
  const bar3 = Math.max(6, Math.round(7 + voiceLevel * 14));

  return (
    <>
      {/* Dim-screen OLED / iOS Safari Wake Lock Overlay */}
      {dimScreen && status === "recording" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Modo pantalla tenue durante grabación"
          onClick={() => setDimScreen(false)}
          className="fixed inset-0 z-50 bg-black/95 text-slate-300 flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer"
        >
          <div className="flex items-center gap-2 text-rose-400 text-sm font-mono font-semibold mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            <span>GRABANDO · {formatDuration(elapsedSec)}</span>
          </div>
          <p className="text-xs text-slate-400 max-w-xs">
            Pantalla tenue activa para evitar suspensión en iOS/móvil.{" "}
            {wakeLocked ? "Wake Lock activo." : "Mantén esta pestaña visible."}
          </p>
          <p className="mt-6 text-[11px] text-slate-500">
            Toca en cualquier lugar para restaurar la pantalla
          </p>
        </div>
      )}

      <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Source & Template Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-0.5 text-xs">
              <button
                type="button"
                disabled={status === "recording" || status === "starting"}
                onClick={() => setSourceMode("mic")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  sourceMode === "mic"
                    ? "bg-slate-900 dark:bg-brand-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Micrófono</span>
              </button>
              {canCaptureTab && (
                <button
                  type="button"
                  disabled={status === "recording" || status === "starting"}
                  onClick={() => setSourceMode("mic_tab")}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    sourceMode === "mic_tab"
                      ? "bg-slate-900 dark:bg-brand-600 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <MonitorSpeaker className="w-3.5 h-3.5" />
                  <span>Mic + Pestaña</span>
                </button>
              )}
            </div>

            <select
              aria-label="Plantilla de minuta IA"
              value={template}
              onChange={(e) =>
                onTemplateChange(e.target.value as TemplateChoice)
              }
              disabled={status === "recording"}
              className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {TEMPLATE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Plantilla: {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Recording Action Buttons */}
          <div className="flex items-center gap-2">
            {status === "recording" && (
              <>
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-950 text-white text-xs font-mono">
                  <div className="flex items-center gap-0.5 h-5">
                    <span
                      className="w-1 bg-sky-400 rounded-full transition-all duration-75"
                      style={{ height: `${bar1}px` }}
                    />
                    <span
                      className="w-1 bg-cyan-300 rounded-full transition-all duration-75"
                      style={{ height: `${bar2}px` }}
                    />
                    <span
                      className="w-1 bg-blue-400 rounded-full transition-all duration-75"
                      style={{ height: `${bar3}px` }}
                    />
                  </div>
                  <span className="text-rose-400 font-semibold">
                    {formatDuration(elapsedSec)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setDimScreen(true)}
                  title="Modo pantalla tenue (recomendado en iOS/móvil)"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium px-2.5 py-1.5 transition-colors"
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Pantalla tenue</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleStopAndFinalize()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-3.5 py-1.5 shadow-sm transition-colors"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Detener y generar minuta</span>
                </button>
              </>
            )}

            {status === "interrupted" && recordingId && (
              <>
                <button
                  type="button"
                  onClick={() => void startCaptureSession(recordingId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Reanudar grabación</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleStopAndFinalize()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-3 py-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generar minuta ahora</span>
                </button>
              </>
            )}

            {(status === "idle" || status === "starting" || status === "stopping") && (
              <button
                type="button"
                disabled={status !== "idle" || isFinalizing}
                onClick={() => void startCaptureSession()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-semibold px-4 py-1.5 shadow-sm transition-colors"
              >
                {status === "starting" || status === "stopping" || isFinalizing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Mic className="w-3.5 h-3.5" />
                )}
                <span>
                  {isFinalizing
                    ? "Generando minuta IA..."
                    : status === "starting"
                      ? "Iniciando audio..."
                      : "Grabar reunión"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Chunk Upload Status / Offline Queue Bar */}
        {(chunks.length > 0 || isOffline || errorMessage) && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              {chunks.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                  <CloudUpload className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  Segmentos: {transcribedCount}/{chunks.length} transcritos
                  {pendingCount > 0 && ` · ${pendingCount} subiendo`}
                  {failedCount > 0 && ` · ${failedCount} en cola offline`}
                </span>
              )}

              {failedCount > 0 && recordingId && (
                <button
                  type="button"
                  onClick={() => void queueRef.current?.retryFailed(recordingId)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200 font-semibold hover:bg-amber-100 dark:hover:bg-amber-500/25"
                >
                  <RefreshCw className="w-3 h-3" />
                  Reintentar pendientes
                </button>
              )}

              {isOffline && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200 font-medium">
                  <WifiOff className="w-3 h-3" />
                  Sin conexión — audio protegido en IndexedDB
                </span>
              )}
            </div>

            {errorMessage && (
              <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </span>
            )}
          </div>
        )}
      </div>
    </>
  );
}
