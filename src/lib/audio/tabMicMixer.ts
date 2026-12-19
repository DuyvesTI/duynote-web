export type CaptureSourceMode = "mic" | "mic_tab";

export interface MixedCaptureSession {
  mode: CaptureSourceMode;
  mixedStream: MediaStream;
  getVoiceLevel: () => number;
  cleanup: () => Promise<void>;
}

export interface TabMicMixerOptions {
  mode: CaptureSourceMode;
  onInterrupted?: (reason: string) => void;
}

/**
 * Captures microphone audio (and optionally browser tab audio from Meet/Zoom/Teams)
 * and mixes them in real time via Web Audio API into a single mono MediaStream.
 */
export async function createTabMicMixer(
  options: TabMicMixerOptions
): Promise<MixedCaptureSession> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    const insecureMsg =
      typeof window !== "undefined" && !window.isSecureContext
        ? "Android/iOS bloquean el micrófono en direcciones http:// por seguridad. Abre DuyNote usando https:// (en Wi-Fi local usa https://192.168.4.232:3443; en AWS Amplify será https:// automático)."
        : "Tu navegador no soporta captura de micrófono (getUserMedia). Usa HTTPS o localhost.";
    throw new Error(insecureMsg);
  }

  const micStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: 48_000,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: true,
    },
    video: false,
  });

  let tabStream: MediaStream | null = null;
  let interrupted = false;

  const notifyInterrupt = (reason: string) => {
    if (interrupted) return;
    interrupted = true;
    options.onInterrupted?.(reason);
  };

  if (options.mode === "mic_tab") {
    if (!navigator.mediaDevices.getDisplayMedia) {
      micStream.getTracks().forEach((t) => t.stop());
      throw new Error(
        "La captura de audio de pestaña solo está disponible en navegadores de escritorio compatibles (Chrome/Edge)."
      );
    }

    try {
      tabStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
    } catch (err) {
      micStream.getTracks().forEach((t) => t.stop());
      throw new Error(
        err instanceof Error
          ? `No se compartió la pestaña: ${err.message}`
          : "Se canceló la selección de pestaña."
      );
    }

    // Stop video tracks immediately — we only need the tab's audio stream
    for (const videoTrack of tabStream.getVideoTracks()) {
      videoTrack.stop();
      tabStream.removeTrack(videoTrack);
    }

    const tabAudioTracks = tabStream.getAudioTracks();
    if (tabAudioTracks.length === 0) {
      micStream.getTracks().forEach((t) => t.stop());
      tabStream.getTracks().forEach((t) => t.stop());
      throw new Error(
        "No se detectó audio en la pestaña compartida. Asegúrate de marcar 'Compartir audio de la pestaña'."
      );
    }

    for (const track of tabAudioTracks) {
      track.onended = () => {
        notifyInterrupt(
          "Se detuvo el audio de la pestaña compartida. Tu grabación fue guardada; puedes reanudar si lo deseas."
        );
      };
    }
  }

  for (const track of micStream.getAudioTracks()) {
    track.onended = () => {
      notifyInterrupt(
        "El micrófono fue interrumpido por el sistema. El segmento en curso se guardó localmente."
      );
    };
  }

  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;

  const audioContext = new AudioContextCtor();
  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  audioContext.onstatechange = () => {
    if ((audioContext.state as string) === "interrupted") {
      notifyInterrupt(
        "iOS/el sistema interrumpió el contexto de audio. Toca 'Reanudar' para continuar en la misma grabación."
      );
    }
  };

  const destination = tabStream
    ? audioContext.createMediaStreamDestination()
    : null;
  if (destination) {
    destination.channelCount = 1;
  }

  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  const analyserData = new Uint8Array(analyser.frequencyBinCount);

  const micSource = audioContext.createMediaStreamSource(micStream);
  const micGain = audioContext.createGain();
  micGain.gain.value = 1.0;
  micSource.connect(micGain);
  if (destination) {
    micGain.connect(destination);
  }
  micGain.connect(analyser);

  let tabSource: MediaStreamAudioSourceNode | null = null;
  let tabGain: GainNode | null = null;

  if (tabStream && destination) {
    tabSource = audioContext.createMediaStreamSource(tabStream);
    tabGain = audioContext.createGain();
    tabGain.gain.value = 1.0;
    tabSource.connect(tabGain);
    tabGain.connect(destination);
    tabGain.connect(analyser);
  }

  const getVoiceLevel = (): number => {
    analyser.getByteTimeDomainData(analyserData);
    let sumSquares = 0;
    for (let i = 0; i < analyserData.length; i++) {
      const normalized = (analyserData[i] - 128) / 128;
      sumSquares += normalized * normalized;
    }
    const rms = Math.sqrt(sumSquares / analyserData.length);
    return Math.min(1, rms * 4.5);
  };

  const cleanup = async () => {
    interrupted = true;
    try {
      micSource.disconnect();
      micGain.disconnect();
      tabSource?.disconnect();
      tabGain?.disconnect();
    } catch {
      // Ignore disconnect errors on already-closed graph
    }
    micStream.getTracks().forEach((t) => {
      t.onended = null;
      t.stop();
    });
    tabStream?.getTracks().forEach((t) => {
      t.onended = null;
      t.stop();
    });
    if (audioContext.state !== "closed") {
      await audioContext.close().catch(() => undefined);
    }
  };

  return {
    mode: options.mode,
    mixedStream: destination ? destination.stream : micStream,
    getVoiceLevel,
    cleanup,
  };
}
