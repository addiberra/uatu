// Where each document was scrolled when the preview last left it, for the
// browser's Back and Forward. Kept for the page's life only: what a new
// page opens at is tab-place.ts's.

import { previewScrollRoot } from "../shell/preview-scroll-root";
import { readingPlaced } from "../shell/reading-anchor";
import { appState } from "../shell/state";

type LeftAt = { view: string; layout: string; top: number };

const leftAt = new Map<string, LeftAt>();
let shown: string | null = null;

/** The preview now shows this document. */
export function documentShown(documentId: string): void {
  shown = documentId;
}

/** Something else is about to take the preview: note where the reader was. */
export function leaveShownDocument(): void {
  if (shown === null) return;
  leftAt.set(shown, { view: appState.viewMode, layout: appState.viewLayout, top: previewScrollRoot().scrollTop });
  shown = null;
}

/**
 * Put a document just loaded back where it was left. False when it was not
 * shown before, or in another view or layout, whose positions mean nothing here.
 */
export function restoreDocumentScroll(documentId: string): boolean {
  const left = leftAt.get(documentId);
  if (!left || left.view !== appState.viewMode || left.layout !== appState.viewLayout) return false;
  previewScrollRoot().scrollTo({ top: left.top, behavior: "instant" });
  readingPlaced();
  return true;
}
