import { describe, expect, it } from "vitest";
import {
  buildUserPrompt,
  composeInstruction,
  extractStreamingDisplay,
  parseStreamingOutput,
  TRANSCRIPT_SENTINEL,
} from "@/lib/ai/prompts";

describe("AI prompts and streaming parsers (port 1:1 from Flutter)", () => {
  it("supports all 4 enrichment templates", () => {
    expect(composeInstruction({ template: "general" })).toBeNull();
    expect(composeInstruction({ template: "meeting" })).toContain(
      "## Resumen ejecutivo"
    );
    expect(composeInstruction({ template: "lecture" })).toContain(
      "## Idea central"
    );
    expect(composeInstruction({ template: "cleanDictation" })).toContain(
      "Dictado limpio"
    );
    expect(
      composeInstruction({
        template: "meeting",
        customInstruction: "Enfócate en presupuesto",
      })
    ).toContain("Enfócate en presupuesto");
  });

  it("hides partial and full TRANSCRIPT_SENTINEL prefixes during streaming", () => {
    const partial = `# Reunión Q4\n\n## Resumen\nTodo acordado.\n<<<DUYNOTE_TRAN`;
    const display = extractStreamingDisplay({
      rawBuffer: partial,
      existingTitle: "Sin título",
    });

    expect(display.extractedTitle).toBe("Reunión Q4");
    expect(display.visibleMarkdown).toBe("## Resumen\nTodo acordado.");
    expect(display.visibleMarkdown).not.toContain("<<<DUYNOTE");

    const full = `# Reunión Q4\n\n## Resumen\nListo.\n${TRANSCRIPT_SENTINEL}\nTranscripción cruda aquí`;
    const displayFull = extractStreamingDisplay({
      rawBuffer: full,
      existingTitle: "Sin título",
    });
    expect(displayFull.visibleMarkdown).toBe("## Resumen\nListo.");
  });

  it("parses title, markdown, action items, and trailing transcript from streaming output", () => {
    const raw = [
      "```markdown",
      "# Kickoff AWS Amplify",
      "",
      "## Tareas pendientes",
      "- [ ] Configurar Cognito",
      "- [ ] Activar Lifecycle Rule 24h en S3",
      "```",
      TRANSCRIPT_SENTINEL,
      "Hola equipo, hoy debemos configurar Cognito y S3.",
    ].join("\n");

    const parsed = parseStreamingOutput({
      rawBuffer: raw,
      fallbackTranscript: "fallback",
      fallbackTitle: "Sin título",
      sttProviderLabel: "Groq Whisper",
      llmProviderLabel: "Groq",
    });

    expect(parsed.suggestedTitle).toBe("Kickoff AWS Amplify");
    expect(parsed.actionItems).toEqual([
      "Configurar Cognito",
      "Activar Lifecycle Rule 24h en S3",
    ]);
    expect(parsed.transcript).toBe(
      "Hola equipo, hoy debemos configurar Cognito y S3."
    );
  });

  it("builds user prompt preserving existing notes", () => {
    const prompt = buildUserPrompt({
      existingTitle: "Mi nota",
      existingMarkdown: "- Punto previo",
      transcript: "Transcripción de prueba",
    });
    expect(prompt).toContain("=== APUNTES ACTUALES DEL USUARIO (conservar y enriquecer) ===");
    expect(prompt).toContain("- Punto previo");
    expect(prompt).toContain("Transcripción de prueba");
  });
});
