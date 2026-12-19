export interface OrderedTranscriptChunk {
  seq: number;
  transcriptText: string | null;
}

/**
 * Extracts the trailing N words from the previous chunk's transcript
 * to pass as continuity `prompt` to Whisper / STT models.
 */
export function extractTailContextWords(
  previousTranscript: string | null | undefined,
  maxWords = 25
): string | undefined {
  if (!previousTranscript) return undefined;
  const words = previousTranscript.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return undefined;
  return words.slice(-maxWords).join(" ");
}

function normalizeWord(word: string): string {
  return word
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

/**
 * Assembles ordered recording chunks into a single coherent transcript,
 * trimming exact 2..8-word overlaps caused by the ~750ms segment handoff.
 */
export function assembleOrderedChunks(
  chunks: OrderedTranscriptChunk[]
): string {
  const sorted = [...chunks]
    .sort((a, b) => a.seq - b.seq)
    .map((c) => c.transcriptText?.trim() ?? "")
    .filter((t) => t.length > 0);

  if (sorted.length === 0) return "";
  if (sorted.length === 1) return sorted[0];

  const mergedWords = sorted[0].split(/\s+/);

  for (let idx = 1; idx < sorted.length; idx++) {
    const nextWords = sorted[idx].split(/\s+/);
    const maxOverlap = Math.min(8, mergedWords.length, nextWords.length);
    let overlapLen = 0;

    for (let k = maxOverlap; k >= 2; k--) {
      let allMatch = true;
      for (let j = 0; j < k; j++) {
        const left = normalizeWord(mergedWords[mergedWords.length - k + j]);
        const right = normalizeWord(nextWords[j]);
        if (!left || left !== right) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        overlapLen = k;
        break;
      }
    }

    mergedWords.push(...nextWords.slice(overlapLen));
  }

  return mergedWords.join(" ").trim();
}
