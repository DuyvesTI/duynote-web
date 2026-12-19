/**
 * Port 1:1 from lib/features/notes/domain/markdown_task_helper.dart
 * Toggles the targetIndex-th Markdown task list checkbox (`- [ ]` <-> `- [x]`).
 */
export function toggleMarkdownTaskAtIndex(
  markdown: string,
  targetIndex: number
): string {
  if (targetIndex < 0) return markdown;
  const pattern = /^(\s*[-*+]\s+\[)([ xX])(\])/gm;
  let current = 0;

  return markdown.replace(
    pattern,
    (fullMatch, prefix: string, state: string, suffix: string) => {
      if (current++ !== targetIndex) {
        return fullMatch;
      }
      const nextState = state.trim().length === 0 ? "x" : " ";
      return `${prefix}${nextState}${suffix}`;
    }
  );
}

export interface MarkdownTaskItem {
  index: number;
  checked: boolean;
  label: string;
}

export function extractMarkdownTasks(markdown: string): MarkdownTaskItem[] {
  const pattern = /^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/gm;
  const tasks: MarkdownTaskItem[] = [];
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(markdown)) !== null) {
    tasks.push({
      index: index++,
      checked: match[1].trim().length > 0,
      label: match[2].trim(),
    });
  }
  return tasks;
}
