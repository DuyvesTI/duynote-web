import type { EnrichmentTemplate } from "./prompts";

/**
 * Lightweight heuristic structurer ported from
 * lib/features/local_llm/domain/offline_heuristic_enricher.dart
 * Used only as a local development fallback when no external LLM API keys are configured.
 */
export function buildHeuristicMarkdown(input: {
  transcript: string;
  existingTitle: string;
  existingMarkdown: string;
  template: EnrichmentTemplate;
}): string {
  const cleaned = input.transcript
    .replace(/\b(eh+|em+|mmm+|uh+|um+)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const sentences = cleaned
    .split(/(?<=[.?!;])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const taskPattern =
    /\b(hay que|tenemos que|tengo que|debemos|acordamos|pendiente|recordar|enviar|revisar|agendar|confirmar|entregar|preparar)\b/i;

  const actionItems = sentences
    .filter((s) => taskPattern.test(s))
    .map((s) => s.replace(/[.?!]+$/, "").trim())
    .slice(0, 6);

  const firstWords = (sentences[0] || cleaned || "Resumen de reunión")
    .split(/\s+/)
    .slice(0, 7)
    .join(" ");

  const title =
    input.existingTitle.trim() &&
    input.existingTitle.trim().toLowerCase() !== "sin título" &&
    input.existingTitle.trim().toLowerCase() !== "nueva nota"
      ? input.existingTitle.trim()
      : firstWords;

  const lines: string[] = [`# ${title}`, ""];

  if (input.existingMarkdown.trim()) {
    lines.push(input.existingMarkdown.trim(), "", "---", "");
  }

  if (input.template === "cleanDictation") {
    lines.push(sentences.join(" "));
    return lines.join("\n");
  }

  if (input.template === "lecture") {
    lines.push("## Idea central", sentences.slice(0, 2).join(" ") || cleaned, "");
    lines.push("## Conceptos clave explicados");
    for (const s of sentences.slice(0, 6)) {
      lines.push(`- ${s}`);
    }
    lines.push("", "## Preguntas de repaso");
    lines.push(`- ¿Cuál es la conclusión principal sobre ${firstWords.toLowerCase()}?`);
    return lines.join("\n");
  }

  if (input.template === "meeting") {
    lines.push("## Resumen ejecutivo", sentences.slice(0, 2).join(" ") || cleaned, "");
    lines.push("## Acuerdos y decisiones clave");
    for (const s of sentences.slice(0, 6)) {
      lines.push(`- ${s}`);
    }
    if (actionItems.length > 0) {
      lines.push("", "## Tareas pendientes");
      for (const item of actionItems) {
        lines.push(`- [ ] ${item}`);
      }
    }
    return lines.join("\n");
  }

  // General template
  lines.push("## Ideas clave");
  for (const s of sentences.slice(0, 6)) {
    lines.push(`- ${s}`);
  }
  if (actionItems.length > 0) {
    lines.push("", "## Tareas pendientes");
    for (const item of actionItems) {
      lines.push(`- [ ] ${item}`);
    }
  }
  return lines.join("\n");
}
