"use client";

import { useMemo, useState } from "react";
import { GitCompare, RotateCcw } from "lucide-react";
import { computeMarkdownDiff } from "@/lib/markdown/diffService";

export interface NoteRevisionItem {
  id: string;
  previousTitle: string;
  previousMarkdown: string;
  proposedTitle: string | null;
  proposedMarkdown: string | null;
  transcriptSnapshot: string | null;
  source: string;
  createdAt: string;
}

export function RevisionDiffViewer({
  revisions,
  currentMarkdown,
  onRestore,
}: {
  revisions: NoteRevisionItem[];
  currentMarkdown: string;
  onRestore: (revisionId: string) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(
    revisions[0]?.id ?? null
  );
  const [restoring, setRestoring] = useState(false);

  const selected =
    revisions.find((r) => r.id === selectedId) ?? revisions[0] ?? null;

  const diff = useMemo(() => {
    if (!selected) return null;
    return computeMarkdownDiff(
      selected.previousMarkdown,
      selected.proposedMarkdown ?? currentMarkdown
    );
  }, [selected, currentMarkdown]);

  if (revisions.length === 0 || !selected || !diff) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-slate-500 dark:text-slate-400">
        <GitCompare className="w-6 h-6 text-slate-300 dark:text-slate-600 mb-2" />
        <p>Aún no hay revisiones IA para esta nota.</p>
        <p className="mt-1 text-slate-400 dark:text-slate-500">
          Cuando generes una minuta desde audio, aquí podrás comparar cambios y restaurar tu versión anterior.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-3 p-5 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Seleccionar revisión"
            value={selected.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {revisions.map((rev) => (
              <option key={rev.id} value={rev.id}>
                {new Date(rev.createdAt).toLocaleString("es-CL")} · {rev.source}
              </option>
            ))}
          </select>

          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
            +{diff.addedWords} palabras
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
            -{diff.removedWords} palabras
          </span>
        </div>

        <button
          type="button"
          disabled={restoring}
          onClick={async () => {
            setRestoring(true);
            try {
              await onRestore(selected.id);
            } finally {
              setRestoring(false);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{restoring ? "Restaurando..." : "Restaurar versión previa"}</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
        {diff.segments.map((seg, idx) => {
          if (seg.kind === "insert") {
            return (
              <ins
                key={idx}
                className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-200 no-underline rounded px-0.5"
              >
                {seg.text}
              </ins>
            );
          }
          if (seg.kind === "delete") {
            return (
              <del
                key={idx}
                className="bg-rose-100 dark:bg-rose-500/20 text-rose-900 dark:text-rose-300 line-through rounded px-0.5"
              >
                {seg.text}
              </del>
            );
          }
          return <span key={idx}>{seg.text}</span>;
        })}
      </div>

      {selected.transcriptSnapshot && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Transcripción literal de la grabación
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
            {selected.transcriptSnapshot}
          </p>
        </div>
      )}
    </div>
  );
}
