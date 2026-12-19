import { describe, expect, it } from "vitest";
import { computeMarkdownDiff } from "@/lib/markdown/diffService";
import {
  extractMarkdownTasks,
  toggleMarkdownTaskAtIndex,
} from "@/lib/markdown/taskHelper";

describe("Markdown Diff & Task Helpers", () => {
  it("computes added and removed words accurately", () => {
    const original = "Cliente quiere propuesta rápida.";
    const proposed = "Cliente quiere propuesta técnica sin mensualidades.";
    const diff = computeMarkdownDiff(original, proposed);

    expect(diff.hasChanges).toBe(true);
    expect(diff.addedWords).toBeGreaterThanOrEqual(3);
    expect(diff.removedWords).toBeGreaterThanOrEqual(1);
    expect(diff.segments.some((s) => s.kind === "insert")).toBe(true);
    expect(diff.segments.some((s) => s.kind === "delete")).toBe(true);
  });

  it("reports no changes when strings are identical", () => {
    const diff = computeMarkdownDiff("Texto igual", "Texto igual");
    expect(diff.hasChanges).toBe(false);
    expect(diff.addedWords).toBe(0);
    expect(diff.removedWords).toBe(0);
  });

  it("toggles the exact N-th markdown checkbox", () => {
    const md = [
      "## Tareas",
      "- [ ] Primera tarea",
      "- [x] Segunda tarea",
      "- [ ] Tercera tarea",
    ].join("\n");

    const toggled1 = toggleMarkdownTaskAtIndex(md, 0);
    expect(toggled1).toContain("- [x] Primera tarea");
    expect(toggled1).toContain("- [x] Segunda tarea");
    expect(toggled1).toContain("- [ ] Tercera tarea");

    const toggled2 = toggleMarkdownTaskAtIndex(toggled1, 1);
    expect(toggled2).toContain("- [ ] Segunda tarea");

    const tasks = extractMarkdownTasks(toggled2);
    expect(tasks).toEqual([
      { index: 0, checked: true, label: "Primera tarea" },
      { index: 1, checked: false, label: "Segunda tarea" },
      { index: 2, checked: false, label: "Tercera tarea" },
    ]);
  });
});
