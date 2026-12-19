export interface SttTranscribeInput {
  audioBuffer: Buffer;
  mimeType: string;
  fileName: string;
  prompt?: string;
  language?: string;
}

export interface SttTranscribeOutput {
  text: string;
  providerLabel: string;
  durationSec?: number;
}

export interface SttProvider {
  readonly label: string;
  transcribe(input: SttTranscribeInput): Promise<SttTranscribeOutput>;
}

const DEFAULT_SPANISH_STYLE_PROMPT =
  "Transcripción fiel de reunión o apuntes de voz en español, con puntuación correcta, mayúsculas, nombres propios y términos técnicos bien escritos.";

const WHISPER_GHOST_PATTERNS: RegExp[] = [
  /subt[ií]tulos realizados por la comunidad de amara\.org\.?/gi,
  /gracias por ver el video\.?/gi,
  /suscr[ií]bete al canal\.?/gi,
];

/**
 * Cleans degenerate Whisper repetition loops (e.g., "y y y y y y soy...")
 * and common silent-segment subtitle hallucinations.
 */
export function cleanWhisperTranscript(raw: string): string {
  let text = raw.trim();
  if (!text) return "";

  for (const pattern of WHISPER_GHOST_PATTERNS) {
    text = text.replace(pattern, " ");
  }

  // Remove leading stutter loops like "y y y y y soy..." -> "soy..."
  text = text.replace(/^([\p{L}\p{N}]{1,3})(?:[,\s]+\1){3,}[,\s]+/iu, "");

  // Collapse any mid-sentence 4+ repeated identical word loops into a single occurrence
  text = text.replace(/\b([\p{L}\p{N}]+)(?:[,\s]+\1){3,}\b/giu, "$1");

  return text.replace(/\s+/g, " ").trim();
}

export class GroqWhisperProvider implements SttProvider {
  readonly label: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "whisper-large-v3") {
    this.apiKey = apiKey;
    this.model = model;
    this.label = `Groq Whisper (${model})`;
  }

  async transcribe(input: SttTranscribeInput): Promise<SttTranscribeOutput> {
    const form = new FormData();
    const arrayBuffer = input.audioBuffer.buffer.slice(
      input.audioBuffer.byteOffset,
      input.audioBuffer.byteOffset + input.audioBuffer.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([arrayBuffer], { type: input.mimeType });
    form.append("file", blob, input.fileName);
    form.append("model", this.model);
    form.append("response_format", "verbose_json");
    form.append("temperature", "0");
    if (input.language) {
      form.append("language", input.language);
    }

    const effectivePrompt =
      input.prompt && input.prompt.trim().length > 0
        ? input.prompt.trim()
        : DEFAULT_SPANISH_STYLE_PROMPT;
    form.append("prompt", effectivePrompt);

    const res = await fetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: form,
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq Whisper HTTP ${res.status}: ${errText}`);
    }

    const data = (await res.json()) as { text?: string; duration?: number };
    const serverDuration =
      typeof data.duration === "number" &&
      Number.isFinite(data.duration) &&
      data.duration > 0
        ? Math.ceil(data.duration)
        : undefined;
    return {
      text: cleanWhisperTranscript(data.text ?? ""),
      providerLabel: this.label,
      durationSec: serverDuration,
    };
  }
}

export class DeepgramNovaProvider implements SttProvider {
  readonly label: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "nova-3") {
    this.apiKey = apiKey;
    this.model = model;
    this.label = `Deepgram (${model})`;
  }

  async transcribe(input: SttTranscribeInput): Promise<SttTranscribeOutput> {
    const params = new URLSearchParams({
      model: this.model,
      smart_format: "true",
      punctuate: "true",
      ...(input.language
        ? { language: input.language }
        : { detect_language: "true" }),
    });

    const res = await fetch(
      `https://api.deepgram.com/v1/listen?${params.toString()}`,
      {
        method: "POST",
        headers: {
          Authorization: `Token ${this.apiKey}`,
          "Content-Type": input.mimeType,
        },
        body: new Uint8Array(input.audioBuffer),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Deepgram HTTP ${res.status}: ${errText}`);
    }

    const data = (await res.json()) as {
      results?: {
        channels?: Array<{
          alternatives?: Array<{ transcript?: string }>;
        }>;
      };
    };

    const transcript =
      data.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? "";

    return {
      text: cleanWhisperTranscript(transcript),
      providerLabel: this.label,
    };
  }
}

class MockDevSttProvider implements SttProvider {
  readonly label = "Mock Dev STT (Sin GROQ_API_KEY)";

  async transcribe(input: SttTranscribeInput): Promise<SttTranscribeOutput> {
    return {
      text: `[Modo Demo sin GROQ_API_KEY — ${input.fileName}, ${input.audioBuffer.byteLength} bytes] Configura tu GROQ_API_KEY en web/.env.local para transcribir tu voz real con Groq Whisper Large v3 y redactar notas inteligentes.`,
      providerLabel: this.label,
    };
  }
}

export function buildSttProviderChain(): SttProvider[] {
  const preferred = (process.env.STT_PROVIDER ?? "groq").trim().toLowerCase();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const deepgramKey = process.env.DEEPGRAM_API_KEY?.trim();
  const primaryGroqModel =
    process.env.GROQ_WHISPER_MODEL?.trim() || "whisper-large-v3";
  const fallbackGroqModel =
    primaryGroqModel === "whisper-large-v3"
      ? "whisper-large-v3-turbo"
      : "whisper-large-v3";
  const deepgramModel = process.env.DEEPGRAM_MODEL?.trim() || "nova-3";

  const providers: SttProvider[] = [];

  if (preferred === "deepgram") {
    if (deepgramKey) providers.push(new DeepgramNovaProvider(deepgramKey, deepgramModel));
    if (groqKey) {
      providers.push(new GroqWhisperProvider(groqKey, primaryGroqModel));
      providers.push(new GroqWhisperProvider(groqKey, fallbackGroqModel));
    }
  } else {
    if (groqKey) {
      providers.push(new GroqWhisperProvider(groqKey, primaryGroqModel));
      providers.push(new GroqWhisperProvider(groqKey, fallbackGroqModel));
    }
    if (deepgramKey) providers.push(new DeepgramNovaProvider(deepgramKey, deepgramModel));
  }

  if (
    providers.length === 0 &&
    process.env.NODE_ENV !== "production" &&
    (preferred === "mock" || process.env.AI_DEV_FALLBACK === "heuristic")
  ) {
    providers.push(new MockDevSttProvider());
  }

  if (providers.length === 0) {
    throw new Error(
      "No hay proveedor STT configurado en el servidor (define GROQ_API_KEY o DEEPGRAM_API_KEY)."
    );
  }

  return providers;
}

export async function transcribeWithFallback(
  input: SttTranscribeInput
): Promise<SttTranscribeOutput> {
  const chain = buildSttProviderChain();
  let lastError: unknown = null;

  for (const provider of chain) {
    try {
      return await provider.transcribe(input);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Fallaron todos los proveedores STT configurados.");
}
