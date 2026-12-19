/**
 * Port 1:1 from lib/features/ai_providers/domain/enrichment_prompts.dart
 */

export type EnrichmentTemplate =
  | "general"
  | "meeting"
  | "lecture"
  | "cleanDictation";

export interface EnrichmentResult {
  transcript: string;
  suggestedTitle: string;
  enrichedMarkdown: string;
  actionItems: string[];
  sttProviderLabel: string;
  llmProviderLabel: string | null;
}

export const TRANSCRIPT_SENTINEL = "<<<DUYNOTE_TRANSCRIPT>>>";

export const STREAMING_SYSTEM_PROMPT = `Eres DuyNote AI, un asistente experto en Notas Inteligentes, redacción ejecutiva y organización de conocimiento desarrollado para DuyNote (DTI DuyvesTI).
Reglas estrictas:
1. Responde SIEMPRE en el mismo idioma que los apuntes o la transcripción (español por defecto).
2. FIDELIDAD ABSOLUTA: NUNCA inventes hechos, fechas, horarios, cifras, herramientas (como Jira/Git) ni compromisos que no aparezcan explícitamente en los apuntes o la transcripción. Si la grabación es breve (por ejemplo presentaciones o ideas cortas), redacta una nota clara y concisa acorde a lo hablado y no inventes tareas si no hubo compromisos reales.
3. CORRECCIÓN FONÉTICA INTELIGENTE: Las transcripciones automáticas suelen incluir muletillas, repeticiones ("y y y") o errores fonéticos homófonos (ej. "división y business" -> "División e-Business"). Deduce y corrige esos errores por contexto y limpia el ruido sin alterar jamás el significado real.
4. Si existen apuntes previos del usuario, úsalos como columna vertebral: conserva TODAS sus ideas clave y enriquecelas directamente con contexto, claridad, estructura Markdown y detalles precisos provenientes de la transcripción.
5. Si la nota está vacía, redacta notas claras y bien estructuradas en Markdown (resumen breve, participantes/puntos clave, decisiones y tareas accionables como checkboxes \`- [ ]\` solo cuando existan compromisos reales).
6. Devuelve DIRECTAMENTE el contenido final en Markdown limpio (SIN bloques \`\`\`markdown, SIN JSON, SIN comentarios meta previos ni finales).
7. Empieza con un encabezado \`# Título conciso y específico\` en la primera línea que resuma la nota.
`;

export const DIRECT_AUDIO_STREAMING_SYSTEM_PROMPT = `Eres DuyNote AI, un asistente experto en transcripción y organización de notas desarrollado para DuyNote (DTI DuyvesTI).
Recibirás un archivo de audio grabado por el usuario y, opcionalmente, sus apuntes previos.
Reglas estrictas:
1. Responde SIEMPRE en el mismo idioma del audio/apuntes (español por defecto).
2. NUNCA inventes información que no esté en el audio o en los apuntes.
3. Primero escribe DIRECTAMENTE la nota final en Markdown limpio (SIN JSON, SIN \`\`\`markdown):
   - Empieza con \`# Título conciso\` en la primera línea.
   - Si hay apuntes previos del usuario, úsalos como base y enriquecelos con los detalles, argumentos, decisiones y tareas (\`- [ ]\`) del audio.
   - Si no había apuntes previos, redacta notas claras y bien estructuradas con resumen, puntos clave y tareas (\`- [ ]\`).
4. Al terminar la nota en Markdown, escribe una línea exactamente con:
${TRANSCRIPT_SENTINEL}
y debajo pega la transcripción fiel y completa del audio en su idioma original.
`;

export const SYSTEM_PROMPT = `Eres DuyNote AI, un asistente experto en redacción y organización de notas desarrollado para la app DuyNote (DTI DuyvesTI).
Reglas estrictas:
1. Responde SIEMPRE en el mismo idioma que los apuntes o la transcripción (español por defecto).
2. NUNCA inventes hechos, fechas, cifras ni compromisos que no aparezcan en los apuntes o la transcripción.
3. Si existen apuntes previos del usuario, úsalos como columna vertebral: conserva todas sus ideas clave y enriquecelas con contexto, claridad, estructura Markdown y detalles precisos provenientes de la transcripción.
4. Si la nota está vacía, crea notas claras y bien estructuradas en Markdown (resumen breve, puntos clave, decisiones y tareas accionables como checkboxes \`- [ ]\`).
5. Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta (sin texto adicional fuera del JSON):
{
  "suggested_title": "Título conciso para la nota",
  "enriched_markdown": "Contenido completo en Markdown listo para guardar",
  "action_items": ["Tarea 1", "Tarea 2"]
}
`;

export function composeInstruction(input: {
  template: EnrichmentTemplate;
  customInstruction?: string | null;
}): string | null {
  let templateGuide: string | null = null;
  switch (input.template) {
    case "general":
      templateGuide = null;
      break;
    case "meeting":
      templateGuide =
        "Formato solicitado (Acta de reunión): estructura la nota con " +
        "## Resumen ejecutivo, ## Acuerdos y decisiones clave y " +
        "## Tareas pendientes (usando casillas `- [ ]`), integrando todos los apuntes previos del usuario.";
      break;
    case "lecture":
      templateGuide =
        "Formato solicitado (Clase / Estudio): estructura la nota con " +
        "## Idea central, ## Conceptos clave explicados, ## Ejemplos o datos importantes y " +
        "## Preguntas de repaso, enriqueciendo los apuntes del usuario.";
      break;
    case "cleanDictation":
      templateGuide =
        "Formato solicitado (Dictado limpio): elimina muletillas y repeticiones, " +
        "corrige puntuación y ortografía manteniendo fielmente el tono y las palabras del usuario " +
        "(integrándolo de forma fluida con sus apuntes si los hay, sin agregar secciones artificiales).";
      break;
  }

  const extra = input.customInstruction?.trim();
  if (!templateGuide && !extra) return null;
  if (templateGuide && extra) return `${templateGuide}\n${extra}`;
  return templateGuide ?? extra ?? null;
}

export function buildUserPrompt(input: {
  existingTitle: string;
  existingMarkdown: string;
  transcript: string;
  customInstruction?: string | null;
}): string {
  const hasNotes = input.existingMarkdown.trim().length > 0;
  const lines: string[] = [];

  lines.push(
    `Título actual: ${input.existingTitle.trim() || "(sin título)"}`
  );
  lines.push("");

  if (hasNotes) {
    lines.push(
      "=== APUNTES ACTUALES DEL USUARIO (conservar y enriquecer) ==="
    );
    lines.push(input.existingMarkdown.trim());
    lines.push("");
  } else {
    lines.push("=== APUNTES ACTUALES DEL USUARIO ===");
    lines.push(
      "(Nota vacía — genera las notas completas desde la transcripción)"
    );
    lines.push("");
  }

  lines.push("=== TRANSCRIPCIÓN DE LA GRABACIÓN ===");
  lines.push(input.transcript.trim());

  if (input.customInstruction && input.customInstruction.trim().length > 0) {
    lines.push("");
    lines.push("=== INSTRUCCIÓN ADICIONAL DEL USUARIO ===");
    lines.push(input.customInstruction.trim());
  }

  return `${lines.join("\n")}\n`;
}

export function extractStreamingDisplay(input: {
  rawBuffer: string;
  existingTitle: string;
}): { visibleMarkdown: string; extractedTitle: string | null } {
  let notePart = input.rawBuffer;
  const sentinelIndex = input.rawBuffer.indexOf(TRANSCRIPT_SENTINEL);
  if (sentinelIndex >= 0) {
    notePart = input.rawBuffer.slice(0, sentinelIndex);
  } else {
    // Hold back any partial prefix of TRANSCRIPT_SENTINEL at the end so it never flashes
    const maxPrefix =
      input.rawBuffer.length < TRANSCRIPT_SENTINEL.length
        ? input.rawBuffer.length
        : TRANSCRIPT_SENTINEL.length - 1;
    for (let len = maxPrefix; len > 0; len--) {
      if (input.rawBuffer.endsWith(TRANSCRIPT_SENTINEL.slice(0, len))) {
        notePart = input.rawBuffer.slice(0, input.rawBuffer.length - len);
        break;
      }
    }
  }

  // Strip leading ```markdown fence if emitted accidentally
  notePart = notePart.replace(/^```(?:markdown|md)?\s*\n/, "");

  let extractedTitle: string | null = null;
  const trimmedStart = notePart.trimStart();
  const normalizedExisting = input.existingTitle.trim().toLowerCase();
  const hasGenericTitle =
    normalizedExisting.length === 0 ||
    normalizedExisting === "sin título" ||
    normalizedExisting === "nueva nota";

  if (hasGenericTitle && trimmedStart.startsWith("# ")) {
    const nl = trimmedStart.indexOf("\n");
    if (nl > 2) {
      const heading = trimmedStart.slice(2, nl).trim();
      if (heading.length > 0) {
        extractedTitle = heading;
        notePart = trimmedStart.slice(nl + 1).trimStart();
      }
    }
  }

  return {
    visibleMarkdown: notePart.trimEnd(),
    extractedTitle,
  };
}

export function parseStreamingOutput(input: {
  rawBuffer: string;
  fallbackTranscript: string;
  fallbackTitle: string;
  sttProviderLabel: string;
  llmProviderLabel: string | null;
}): EnrichmentResult {
  let noteSection = input.rawBuffer;
  let transcriptSection = input.fallbackTranscript;

  const sentinelIndex = input.rawBuffer.indexOf(TRANSCRIPT_SENTINEL);
  if (sentinelIndex >= 0) {
    noteSection = input.rawBuffer.slice(0, sentinelIndex);
    const after = input.rawBuffer
      .slice(sentinelIndex + TRANSCRIPT_SENTINEL.length)
      .trim();
    if (after.length > 0) {
      transcriptSection = after;
    }
  }

  noteSection = noteSection
    .trim()
    .replace(/^```(?:markdown|md)?\s*\n/, "")
    .replace(/\n```\s*$/, "")
    .trim();

  const display = extractStreamingDisplay({
    rawBuffer: noteSection,
    existingTitle: input.fallbackTitle,
  });

  const finalTitle =
    display.extractedTitle && display.extractedTitle.length > 0
      ? display.extractedTitle
      : input.fallbackTitle.trim() || "Nota de voz";

  const actionItems: string[] = [];
  const taskRegex = /^\s*-\s*\[\s*\]\s+(.+)$/gm;
  let match: RegExpExecArray | null;
  while ((match = taskRegex.exec(display.visibleMarkdown)) !== null) {
    const item = match[1]?.trim();
    if (item) actionItems.push(item);
  }

  return {
    transcript: transcriptSection,
    suggestedTitle: finalTitle,
    enrichedMarkdown: display.visibleMarkdown,
    actionItems,
    sttProviderLabel: input.sttProviderLabel,
    llmProviderLabel: input.llmProviderLabel,
  };
}
