/**
 * Port from lib/features/enrichment_preview/domain/markdown_diff_service.dart
 * Computes semantic token-level diffs with added/removed word counts.
 */

export type DiffKind = "equal" | "insert" | "delete";

export interface DiffSegment {
  kind: DiffKind;
  text: string;
}

export interface DiffSummary {
  segments: DiffSegment[];
  addedWords: number;
  removedWords: number;
  hasChanges: boolean;
}

function tokenize(text: string): string[] {
  if (!text) return [];
  return text.match(/\S+|\s+/g) ?? [];
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function computeMarkdownDiff(
  original: string,
  proposed: string
): DiffSummary {
  if (original === proposed) {
    return {
      segments: original ? [{ kind: "equal", text: original }] : [],
      addedWords: 0,
      removedWords: 0,
      hasChanges: false,
    };
  }

  const a = tokenize(original);
  const b = tokenize(proposed);

  // Guard against huge quadratic DP tables by falling back to line-level diff
  const useLines = a.length * b.length > 250_000;
  const seqA = useLines ? original.split(/(?<=\n)/) : a;
  const seqB = useLines ? proposed.split(/(?<=\n)/) : b;

  const m = seqA.length;
  const n = seqB.length;
  const dp: Int32Array[] = Array.from({ length: m + 1 }, () =>
    new Int32Array(n + 1)
  );

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (seqA[i] === seqB[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const rawSegments: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (seqA[i] === seqB[j]) {
      rawSegments.push({ kind: "equal", text: seqA[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawSegments.push({ kind: "delete", text: seqA[i] });
      i++;
    } else {
      rawSegments.push({ kind: "insert", text: seqB[j] });
      j++;
    }
  }

  while (i < m) {
    rawSegments.push({ kind: "delete", text: seqA[i++] });
  }
  while (j < n) {
    rawSegments.push({ kind: "insert", text: seqB[j++] });
  }

  // Merge adjacent segments of the same kind
  const segments: DiffSegment[] = [];
  for (const seg of rawSegments) {
    if (!seg.text) continue;
    const prev = segments[segments.length - 1];
    if (prev && prev.kind === seg.kind) {
      prev.text += seg.text;
    } else {
      segments.push({ ...seg });
    }
  }

  let addedWords = 0;
  let removedWords = 0;
  for (const seg of segments) {
    if (seg.kind === "insert") addedWords += countWords(seg.text);
    if (seg.kind === "delete") removedWords += countWords(seg.text);
  }

  return {
    segments,
    addedWords,
    removedWords,
    hasChanges: addedWords > 0 || removedWords > 0,
  };
}
