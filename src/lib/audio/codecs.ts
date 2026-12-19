export interface AudioCodecSelection {
  mimeType: string;
  extension: "webm" | "m4a" | "mp4";
  audioBitsPerSecond: number;
}

const PREFERRED_CODECS: Array<{
  mimeType: string;
  extension: "webm" | "m4a" | "mp4";
}> = [
  { mimeType: "audio/webm;codecs=opus", extension: "webm" },
  { mimeType: "audio/webm", extension: "webm" },
  { mimeType: "audio/mp4;codecs=mp4a.40.2", extension: "m4a" },
  { mimeType: "audio/mp4", extension: "mp4" },
];

export const TARGET_VOICE_BITRATE = 96_000;

export function selectSupportedAudioCodec(): AudioCodecSelection {
  if (typeof window !== "undefined" && typeof MediaRecorder !== "undefined") {
    for (const candidate of PREFERRED_CODECS) {
      if (
        typeof MediaRecorder.isTypeSupported === "function" &&
        MediaRecorder.isTypeSupported(candidate.mimeType)
      ) {
        return {
          mimeType: candidate.mimeType,
          extension: candidate.extension,
          audioBitsPerSecond: TARGET_VOICE_BITRATE,
        };
      }
    }
  }

  return {
    mimeType: "audio/webm;codecs=opus",
    extension: "webm",
    audioBitsPerSecond: TARGET_VOICE_BITRATE,
  };
}

export function extensionForMimeType(mimeType: string): "webm" | "m4a" | "mp4" {
  const lower = mimeType.toLowerCase();
  if (lower.includes("mp4")) return "m4a";
  return "webm";
}
