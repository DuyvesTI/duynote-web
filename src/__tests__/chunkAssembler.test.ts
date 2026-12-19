import { describe, expect, it } from "vitest";
import {
  assembleOrderedChunks,
  extractTailContextWords,
} from "@/lib/ai/chunkAssembler";
import { cleanWhisperTranscript } from "@/lib/ai/sttProvider";

describe("Audio Chunk Transcript Assembler", () => {
  it("extracts last 25 words for Whisper continuity prompt", () => {
    const words = Array.from({ length: 40 }, (_, i) => `palabra${i + 1}`).join(
      " "
    );
    const tail = extractTailContextWords(words, 25);
    expect(tail?.split(" ")).toHaveLength(25);
    expect(tail?.startsWith("palabra16")).toBe(true);
    expect(tail?.endsWith("palabra40")).toBe(true);
  });

  it("sorts out-of-order chunks by seq and deduplicates overlap boundary", () => {
    const assembled = assembleOrderedChunks([
      {
        seq: 2,
        transcriptText:
          "y finalmente aprobamos el presupuesto para el despliegue en AWS.",
      },
      {
        seq: 0,
        transcriptText:
          "Buenos días equipo hoy revisamos el cronograma del proyecto",
      },
      {
        seq: 1,
        transcriptText:
          "el cronograma del proyecto y definimos los entregables y finalmente aprobamos",
      },
    ]);

    expect(assembled).toBe(
      "Buenos días equipo hoy revisamos el cronograma del proyecto y definimos los entregables y finalmente aprobamos el presupuesto para el despliegue en AWS."
    );
  });

  it("cleans Whisper leading repetition loops and ghost subtitle hallucinations", () => {
    const dirty =
      "y y y y y y y y soy Marcelo Zabaleta de desarrollo. Subtítulos realizados por la comunidad de Amara.org.";
    expect(cleanWhisperTranscript(dirty)).toBe(
      "soy Marcelo Zabaleta de desarrollo."
    );
  });
});
