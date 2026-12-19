"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*[^*\s][^*]*\*)/g
  );
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-slate-950 dark:text-white"
        >
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-brand-700 dark:text-brand-300 font-mono text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-600 dark:text-brand-400 underline decoration-brand-500/40 hover:decoration-brand-500"
        >
          {linkMatch[1]}
        </a>
      );
    }
    if (
      token.startsWith("*") &&
      token.endsWith("*") &&
      !token.startsWith("**") &&
      token.length > 2
    ) {
      return (
        <em key={idx} className="italic text-slate-700 dark:text-slate-300">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in insecure context
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400">
        <span className="font-mono">{language || "código"}</span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export function SmartMarkdownPreview({
  markdown,
  onToggleTask,
}: {
  markdown: string;
  onToggleTask: (taskIndex: number) => void;
}) {
  const lines = markdown.split("\n");
  const blocks: ReactNode[] = [];
  let taskCounter = 0;

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <CodeBlock key={`code-${i}`} language={lang} code={codeLines.join("\n")} />
      );
      i++;
      continue;
    }

    // GFM Table block
    if (
      trimmed.startsWith("|") &&
      trimmed.endsWith("|") &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
    ) {
      const headers = parseTableCells(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith("|") &&
        lines[i].trim().endsWith("|")
      ) {
        rows.push(parseTableCells(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700"
        >
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80">
              <tr>
                {headers.map((h, hIdx) => (
                  <th
                    key={hIdx}
                    className="px-3 py-2 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700"
                  >
                    {renderInlineFormatting(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-3 py-2 text-slate-700 dark:text-slate-300"
                    >
                      {renderInlineFormatting(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (!trimmed) {
      blocks.push(<div key={`sp-${i}`} className="h-1" />);
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="my-4 border-slate-200 dark:border-slate-800" />
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="text-sm font-bold text-slate-900 dark:text-slate-100 pt-2 tracking-tight"
        >
          {renderInlineFormatting(trimmed.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="text-base font-bold text-slate-950 dark:text-white pt-3 pb-1 border-b border-slate-100 dark:border-slate-800 tracking-tight"
        >
          {renderInlineFormatting(trimmed.slice(3))}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      blocks.push(
        <h1
          key={`h1-${i}`}
          className="text-xl font-bold text-slate-950 dark:text-white pt-1 tracking-tight"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </h1>
      );
      i++;
      continue;
    }

    const taskMatch = rawLine.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/);
    if (taskMatch) {
      const currentIndex = taskCounter++;
      const checked = taskMatch[1].trim().length > 0;
      const label = taskMatch[2];
      blocks.push(
        <button
          key={`task-${i}`}
          type="button"
          onClick={() => onToggleTask(currentIndex)}
          className="w-full text-left flex items-start gap-2.5 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-brand-200 dark:hover:border-brand-500/40 hover:bg-brand-50/30 dark:hover:bg-brand-500/10 transition-colors"
        >
          <span
            className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
              checked
                ? "bg-brand-600 border-brand-600 text-white"
                : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
            }`}
          >
            {checked && <Check className="w-3 h-3" />}
          </span>
          <span
            className={
              checked
                ? "line-through text-slate-400 dark:text-slate-400"
                : "text-slate-800 dark:text-slate-200 font-medium"
            }
          >
            {renderInlineFormatting(label)}
          </span>
        </button>
      );
      i++;
      continue;
    }

    const bulletMatch = rawLine.match(/^\s*[-*+]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push(
        <div key={`ul-${i}`} className="flex items-start gap-2.5 pl-1">
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-600 dark:bg-brand-400 shrink-0" />
          <span>{renderInlineFormatting(bulletMatch[1])}</span>
        </div>
      );
      i++;
      continue;
    }

    const numberedMatch = rawLine.match(/^\s*(\d+)\.\s+(.+)$/);
    if (numberedMatch) {
      blocks.push(
        <div key={`ol-${i}`} className="flex items-start gap-2.5 pl-1">
          <span className="font-semibold text-brand-700 dark:text-brand-400 shrink-0">
            {numberedMatch[1]}.
          </span>
          <span>{renderInlineFormatting(numberedMatch[2])}</span>
        </div>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("> ")) {
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="border-l-2 border-brand-400 pl-3 py-0.5 text-slate-600 dark:text-slate-300 italic bg-slate-50/70 dark:bg-slate-800/50 rounded-r-lg"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </blockquote>
      );
      i++;
      continue;
    }

    blocks.push(<p key={`p-${i}`}>{renderInlineFormatting(trimmed)}</p>);
    i++;
  }

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
      {blocks}
    </div>
  );
}
