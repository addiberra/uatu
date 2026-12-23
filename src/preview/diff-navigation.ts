// Previous and next change in the diff on screen: two buttons in the preview
// header, which stays in view while the diff scrolls, and F7 / Shift+F7.

import { shortcutsHeld } from "../shared/shortcut-hold";
import { previewScrollRoot, scrollportRect } from "../shell/preview-scroll-root";
import { groupChanges, stepChange } from "./diff-changes";

const navigationMaybe = document.querySelector<HTMLElement>("#diff-navigation");
const previousMaybe = document.querySelector<HTMLButtonElement>("#diff-previous-change");
const nextMaybe = document.querySelector<HTMLButtonElement>("#diff-next-change");
const statusMaybe = document.querySelector<HTMLElement>("#diff-change-status");

if (!navigationMaybe || !previousMaybe || !nextMaybe || !statusMaybe) {
  throw new Error("uatu UI failed to initialize (preview/diff-navigation)");
}

const navigation: HTMLElement = navigationMaybe;
const previousButton: HTMLButtonElement = previousMaybe;
const nextButton: HTMLButtonElement = nextMaybe;
const status: HTMLElement = statusMaybe;

// Room above a change that was jumped to: the lines that lead up to it.
const LEAD_PX = 56;

// Near the end of a file a change cannot reach the line it is jumped to, and
// the next step would find it again. While nothing has scrolled since the last
// jump, a step counts from that change instead.
let lastJump: { host: Element; scrollTop: number; index: number } | null = null;

function shownDiff(): HTMLElement | null {
  return document.querySelector<HTMLElement>("#preview .uatu-diff-body diffs-container");
}

// Only a diff drawn in rows has changes to step through; the cards and the
// plain fallback for very large diffs have none.
export function syncDiffNavigation(documentShown: boolean): void {
  navigation.hidden = !documentShown || !shownDiff()?.shadowRoot?.querySelector("[data-line][data-line-type^=change-]");
  status.textContent = "";
}

function goToChange(direction: 1 | -1): void {
  const host = shownDiff();
  if (!host?.shadowRoot) return;
  const rows = [...host.shadowRoot.querySelectorAll<HTMLElement>("[data-line][data-line-type^=change-]")];
  const changes = groupChanges(rows.map(row => row.getBoundingClientRect()));
  if (changes.length === 0) return;
  const root = previewScrollRoot();
  const header = document.querySelector<HTMLElement>(".preview-header")?.getBoundingClientRect().bottom ?? 0;
  const line = Math.max(scrollportRect(root).top, header) + LEAD_PX;
  const index = lastJump?.host === host && Math.abs(lastJump.scrollTop - root.scrollTop) < 2 && lastJump.index < changes.length
    ? (lastJump.index + direction + changes.length) % changes.length
    : stepChange(changes, line, direction);
  root.scrollTop += changes[index]!.top - line;
  lastJump = { host, scrollTop: root.scrollTop, index };
  status.textContent = `Change ${index + 1} of ${changes.length}`;
}

export function initDiffNavigation(): void {
  previousButton.addEventListener("click", () => goToChange(-1));
  nextButton.addEventListener("click", () => goToChange(1));
  document.addEventListener("keydown", event => {
    if (event.key !== "F7" || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    // The terminal's own programs read F7.
    if (navigation.hidden || shortcutsHeld() || (event.target instanceof Element && event.target.closest(".terminal-panel"))) return;
    event.preventDefault();
    goToChange(event.shiftKey ? -1 : 1);
  });
}
