"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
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
    return <span key={idx}>{token}</span>;
  });
}

export function SmartMarkdownPreview({
  markdown,
  onToggleTask,
}: {
  markdown: string;
  onToggleTask: (taskIndex: number) => void;
}) {
  const lines = markdown.split("\n");
  let taskCounter = 0;

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        if (/^---+$/.test(trimmed)) {
          return <hr key={idx} className="my-4 border-slate-200 dark:border-slate-800" />;
        }

        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="text-sm font-bold text-slate-900 dark:text-slate-100 pt-2 tracking-tight"
            >
              {renderInlineFormatting(trimmed.slice(4))}
            </h3>
          );
        }

        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="text-base font-bold text-slate-950 dark:text-white pt-3 pb-1 border-b border-slate-100 dark:border-slate-800 tracking-tight"
            >
              {renderInlineFormatting(trimmed.slice(3))}
            </h2>
          );
        }

        if (trimmed.startsWith("# ")) {
          return (
            <h1
              key={idx}
              className="text-xl font-bold text-slate-950 dark:text-white pt-1 tracking-tight"
            >
              {renderInlineFormatting(trimmed.slice(2))}
            </h1>
          );
        }

        const taskMatch = rawLine.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/);
        if (taskMatch) {
          const currentIndex = taskCounter++;
          const checked = taskMatch[1].trim().length > 0;
          const label = taskMatch[2];
          return (
            <button
              key={idx}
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
                    ? "line-through text-slate-400 dark:text-slate-500"
                    : "text-slate-800 dark:text-slate-200 font-medium"
                }
              >
                {renderInlineFormatting(label)}
              </span>
            </button>
          );
        }

        const bulletMatch = rawLine.match(/^\s*[-*+]\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-600 dark:bg-brand-400 shrink-0" />
              <span>{renderInlineFormatting(bulletMatch[1])}</span>
            </div>
          );
        }

        const numberedMatch = rawLine.match(/^\s*(\d+)\.\s+(.+)$/);
        if (numberedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="font-semibold text-brand-700 dark:text-brand-400 shrink-0">
                {numberedMatch[1]}.
              </span>
              <span>{renderInlineFormatting(numberedMatch[2])}</span>
            </div>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-brand-400 pl-3 py-0.5 text-slate-600 dark:text-slate-300 italic bg-slate-50/70 dark:bg-slate-800/50 rounded-r-lg"
            >
              {renderInlineFormatting(trimmed.slice(2))}
            </blockquote>
          );
        }

        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}
