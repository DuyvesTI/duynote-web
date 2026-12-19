import { buildHeuristicMarkdown } from "./offlineHeuristicEnricher";
import type { EnrichmentTemplate } from "./prompts";

export interface LlmStreamInput {
  systemPrompt: string;
  userPrompt: string;
  signal?: AbortSignal;
}

export interface LlmProvider {
  readonly label: string;
  streamEnrich(input: LlmStreamInput): AsyncIterable<string>;
}

const DEFAULT_GROQ_CHAT_MODELS = [
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
];

const EXCLUDED_CHAT_MODEL_TOKENS = [
  "whisper",
  "transcribe",
  "tts",
  "embedding",
  "moderation",
  "guard",
  "safeguard",
  "orpheus",
  "allam",
  "image",
];

async function* parseOpenAiSseStream(
  body: ReadableStream<Uint8Array>
): AsyncIterable<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const parsed = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) yield delta;
        } catch {
          // Skip malformed SSE chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export class OpenAiCompatibleLlmProvider implements LlmProvider {
  readonly label: string;
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(opts: {
    providerName: string;
    baseUrl: string;
    apiKey: string;
    model: string;
  }) {
    this.baseUrl = opts.baseUrl.replace(/\/+$/, "");
    this.apiKey = opts.apiKey;
    this.model = opts.model;
    this.label = `${opts.providerName} (${opts.model})`;
  }

  async *streamEnrich(input: LlmStreamInput): AsyncIterable<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        stream: true,
        temperature: 0.1,
        max_completion_tokens: 3072,
        messages: [
          { role: "system", content: input.systemPrompt },
          { role: "user", content: input.userPrompt },
        ],
      }),
      signal: input.signal,
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => "");
      throw new Error(`${this.label} HTTP ${res.status}: ${text}`);
    }

    yield* parseOpenAiSseStream(res.body);
  }
}

export class GeminiLlmProvider implements LlmProvider {
  readonly label: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "gemini-2.5-flash") {
    this.apiKey = apiKey;
    this.model = model;
    this.label = `Gemini (${model})`;
  }

  async *streamEnrich(input: LlmStreamInput): AsyncIterable<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(this.apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: input.systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: input.userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.1,
        },
      }),
      signal: input.signal,
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => "");
      throw new Error(`${this.label} HTTP ${res.status}: ${text}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          try {
            const parsed = JSON.parse(payload) as {
              candidates?: Array<{
                content?: { parts?: Array<{ text?: string }> };
              }>;
            };
            const text =
              parsed.candidates?.[0]?.content?.parts
                ?.map((p) => p.text ?? "")
                .join("") ?? "";
            if (text) yield text;
          } catch {
            // Skip malformed SSE line
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}

async function discoverLiveGroqChatModels(
  apiKey: string,
  excludeModels: Set<string>
): Promise<string[]> {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Array<{ id?: string }> };
    const ids = (json.data ?? [])
      .map((m) => (m.id ?? "").trim())
      .filter((id) => {
        if (!id || excludeModels.has(id)) return false;
        const lower = id.toLowerCase();
        return !EXCLUDED_CHAT_MODEL_TOKENS.some((tok) => lower.includes(tok));
      });

    ids.sort((a, b) => {
      const rank = (m: string) => {
        const l = m.toLowerCase();
        if (l.includes("qwen")) return 0;
        if (l.includes("gpt-oss-120b")) return 1;
        if (l.includes("llama")) return 2;
        if (l.includes("gpt-oss")) return 3;
        return 4;
      };
      return rank(a) - rank(b);
    });

    return ids.slice(0, 2);
  } catch {
    return [];
  }
}

export function buildLlmProviderChain(): LlmProvider[] {
  const order = (process.env.LLM_PROVIDER_CHAIN ?? "groq,gemini,openai")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const groqKey = process.env.GROQ_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openAiKey = process.env.OPENAI_API_KEY?.trim();

  const providers: LlmProvider[] = [];
  for (const name of order) {
    if (name === "groq" && groqKey) {
      const configured = process.env.GROQ_LLM_MODEL?.trim();
      const groqModels = Array.from(
        new Set(
          [configured, ...DEFAULT_GROQ_CHAT_MODELS].filter(
            (m): m is string => Boolean(m && m.length > 0)
          )
        )
      );
      for (const model of groqModels) {
        providers.push(
          new OpenAiCompatibleLlmProvider({
            providerName: "Groq",
            baseUrl: "https://api.groq.com/openai/v1",
            apiKey: groqKey,
            model,
          })
        );
      }
    } else if (name === "gemini" && geminiKey) {
      providers.push(
        new GeminiLlmProvider(
          geminiKey,
          process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash"
        )
      );
    } else if (name === "openai" && openAiKey) {
      providers.push(
        new OpenAiCompatibleLlmProvider({
          providerName: "OpenAI",
          baseUrl: "https://api.openai.com/v1",
          apiKey: openAiKey,
          model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
        })
      );
    }
  }

  return providers;
}

export async function* streamEnrichWithFallback(input: {
  systemPrompt: string;
  userPrompt: string;
  transcript: string;
  existingTitle: string;
  existingMarkdown: string;
  template: EnrichmentTemplate;
  onProviderSelected?: (providerLabel: string) => void;
  onStage?: (message: string) => void;
  signal?: AbortSignal;
}): AsyncIterable<string> {
  const chain = buildLlmProviderChain();
  let lastError: unknown = null;

  for (let i = 0; i < chain.length; i++) {
    const provider = chain[i];
    let emittedAny = false;
    try {
      input.onProviderSelected?.(provider.label);
      input.onStage?.(`Generando Nota Inteligente en vivo con ${provider.label}...`);
      for await (const chunk of provider.streamEnrich({
        systemPrompt: input.systemPrompt,
        userPrompt: input.userPrompt,
        signal: input.signal,
      })) {
        emittedAny = true;
        yield chunk;
      }
      if (emittedAny) return;
      throw new Error(`${provider.label} devolvió una respuesta vacía.`);
    } catch (err) {
      lastError = err;
      if (emittedAny) throw err;
      if (i < chain.length - 1) {
        input.onStage?.(
          `${provider.label} no disponible; cambiando automáticamente a ${chain[i + 1].label}...`
        );
      }
    }
  }

  // Self-heal Groq model list dynamically if all static Groq models were deprecated
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey && chain.length > 0) {
    const tried = new Set(DEFAULT_GROQ_CHAT_MODELS);
    if (process.env.GROQ_LLM_MODEL?.trim()) {
      tried.add(process.env.GROQ_LLM_MODEL.trim());
    }
    const discovered = await discoverLiveGroqChatModels(groqKey, tried);
    for (const altModel of discovered) {
      const provider = new OpenAiCompatibleLlmProvider({
        providerName: "Groq",
        baseUrl: "https://api.groq.com/openai/v1",
        apiKey: groqKey,
        model: altModel,
      });
      let emittedAny = false;
      try {
        input.onProviderSelected?.(provider.label);
        input.onStage?.(`Auto-curando modelo IA con ${provider.label}...`);
        for await (const chunk of provider.streamEnrich({
          systemPrompt: input.systemPrompt,
          userPrompt: input.userPrompt,
          signal: input.signal,
        })) {
          emittedAny = true;
          yield chunk;
        }
        if (emittedAny) return;
      } catch (err) {
        lastError = err;
        if (emittedAny) throw err;
      }
    }
  }

  // Only fall back to local non-AI heuristic when NO external API key is configured at all
  if (
    chain.length === 0 &&
    process.env.NODE_ENV !== "production" &&
    process.env.AI_DEV_FALLBACK === "heuristic"
  ) {
    const label = "Estructurador Heurístico Local (Dev sin API Key)";
    input.onProviderSelected?.(label);
    input.onStage?.("Generando nota en modo demo local (sin API key)...");
    const markdown = buildHeuristicMarkdown({
      transcript: input.transcript,
      existingTitle: input.existingTitle,
      existingMarkdown: input.existingMarkdown,
      template: input.template,
    });
    const tokens = markdown.split(/(?<=\s)/);
    for (const token of tokens) {
      yield token;
    }
    return;
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(
        "No hay ningún proveedor LLM operativo (verifica GROQ_API_KEY, GEMINI_API_KEY u OPENAI_API_KEY)."
      );
}
