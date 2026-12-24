// What Uatu adds to the rows @pierre/diffs renders: a + or − on every changed
// row, the old line number beside the new one in the unified layout, and a
// spoken form of each row. Pierre keeps the numbers in one column and the code
// in another, so a screen reader met every number before the first line; here
// the numbers are hidden from it and each row says its own change and number.
//
// Attributes and generated content only: the rows' text, which find, copy and
// selection read, stays the file's.

import { attachOverflowCue, syncOverflowCue } from "../shared/overflow-cue";

// Read inside Pierre's shadow root (diff-view.ts passes it as unsafeCSS).
// `content: "+" / attr(…)` shows the mark and speaks the attribute. An engine
// without the alternative-text form drops that line and keeps the one before.
export const DIFF_ROWS_CSS = `
[data-line] {
  padding-inline-start: calc(var(--uatu-diff-line-pad, 1ch) + 2ch);
  padding-inline-end: var(--uatu-diff-line-pad, 1ch);
}
[data-line]::before {
  content: "";
  content: "" / attr(data-spoken);
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: var(--uatu-diff-line-pad, 1ch);
  user-select: none;
  -webkit-user-select: none;
}
[data-line][data-line-type=change-addition]::before {
  content: "+";
  content: "+" / attr(data-spoken);
  color: var(--diffs-fg-number-addition-override, var(--diffs-addition-base));
}
[data-line][data-line-type=change-deletion]::before {
  content: "\\2212";
  content: "\\2212" / attr(data-spoken);
  color: var(--diffs-fg-number-deletion-override, var(--diffs-deletion-base));
}
:host([data-both-numbers]) [data-unified] [data-column-number] {
  display: grid;
  grid-template-columns: repeat(2, calc(var(--uatu-diff-digits) * 1ch));
  column-gap: var(--uatu-diff-number-gap, 1.5ch);
}
:host([data-both-numbers]) [data-unified] [data-line-number-content] {
  min-width: 0;
  grid-area: 1 / 2;
}
:host([data-both-numbers]) [data-unified] [data-line-type=change-deletion] > [data-line-number-content] { grid-area: 1 / 1; }
:host([data-both-numbers]) [data-unified] [data-old-number]::after {
  content: attr(data-old-number);
  grid-area: 1 / 1;
}
/* Wrapped, nothing asks for more than the column: Pierre wraps the file's lines,
   and its own note at the end of a file ("No newline at end of file") must too. */
[data-overflow=wrap] :is([data-line], [data-no-newline], [data-no-newline] *) {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
/* A line that goes on: the app's cue for it (--overflow-fade in styles.css). The
   gutter draws it, being as tall as the rows and staying put as they scroll.
   The scroller is a size container, so 100cqw is what is in view of it. */
[data-code]:is([data-overflow-start], [data-overflow-end]) > [data-gutter]::after {
  content: "";
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  width: 100cqw;
  pointer-events: none;
  background:
    linear-gradient(to right, var(--overflow-line-color) var(--overflow-line), var(--diffs-bg) var(--overflow-line), transparent) var(--uatu-cue-from, 100%) 0 / var(--uatu-cue-start, 0px) 100% no-repeat,
    linear-gradient(to left, var(--overflow-line-color) var(--overflow-line), var(--diffs-bg) var(--overflow-line), transparent) 100% 0 / var(--uatu-cue-end, 0px) 100% no-repeat;
}
[data-code][data-overflow-start] { --uatu-cue-start: var(--overflow-fade); }
[data-code][data-overflow-end] { --uatu-cue-end: var(--overflow-fade); }`;

export type DiffRow = { type: string; line: string; otherLine: string | null };

// "Added, line 4:" before the row's code. An unchanged row in the unified
// layout has a number in both versions; the old one is said only if it differs.
export function spokenDiffRow({ type, line, otherLine }: DiffRow): string {
  if (type === "change-addition") return `Added, line ${line}: `;
  if (type === "change-deletion") return `Removed, old line ${line}: `;
  return otherLine !== null && otherLine !== line ? `Line ${line}, old line ${otherLine}: ` : `Line ${line}: `;
}

// Runs after every render of the diff, an expanded gap included.
export function decorateDiffRows(container: HTMLElement): void {
  const root = container.shadowRoot;
  if (!root) return;
  for (const code of root.querySelectorAll<HTMLElement>("[data-code]")) {
    const unified = code.hasAttribute("data-unified");
    if (!unified) {
      code.setAttribute("role", "group");
      code.setAttribute("aria-label", code.hasAttribute("data-deletions") ? "Old version" : "New version");
    }
    const gutter = code.querySelector<HTMLElement>("[data-gutter]");
    if (gutter) code.style.setProperty("--uatu-cue-from", `${gutter.offsetWidth}px`);
    attachOverflowCue([code]);
    syncOverflowCue(code);
    let last = 0;
    let old = false;
    let current = false;
    const otherLines = new Map<string, string>();
    for (const row of code.querySelectorAll<HTMLElement>("[data-line]")) {
      const type = row.dataset.lineType ?? "";
      const line = row.dataset.line ?? "";
      const otherLine = unified ? row.dataset.altLine ?? null : null;
      row.dataset.spoken = spokenDiffRow({ type, line, otherLine });
      last = Math.max(last, Number(line), Number(otherLine ?? 0));
      if (type !== "change-addition") old = true;
      if (type !== "change-deletion") current = true;
      if (otherLine !== null && row.dataset.lineIndex) otherLines.set(row.dataset.lineIndex, otherLine);
    }
    for (const cell of code.querySelectorAll<HTMLElement>("[data-column-number]")) {
      cell.setAttribute("aria-hidden", "true");
      const otherLine = otherLines.get(cell.dataset.lineIndex ?? "");
      if (otherLine === undefined) cell.removeAttribute("data-old-number");
      else cell.dataset.oldNumber = otherLine;
    }
    // A new or a deleted file has one set of numbers, and needs one column.
    container.toggleAttribute("data-both-numbers", unified && old && current);
    container.style.setProperty("--uatu-diff-digits", String(Math.max(2, String(last).length)));
  }
}
