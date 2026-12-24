// The place in the document on screen, kept in this browser tab for the
// workspace, so that a new page (another workspace and back, the Hub's Back, a
// reload) opens the document where it was left. What is stored are hashes and
// line numbers (kept-place.ts), never a path or text. In the page itself,
// scroll-memory.ts has Back and Forward's positions.

import { textHash } from "../shared/text-hash";
import { documentRevisionKey } from "../shell/document-state";
import { presentationSessionStorage } from "../shell/presentation-storage";
import { appState } from "../shell/state";
import { findPlace, keepPlace, readKeptPlace } from "./kept-place";
import { documentSource } from "./mount";
import { placeReader, readerPlace, type LeftView } from "./reading-place";

const PLACE_KEY = "uatu:reading-place";
const REST_MS = 300;

// Noted while the reader rests: in touch mode the Preview may be hidden, and
// have no place to measure, by the time the page is left.
let noted: LeftView | null = null;
// Rendered names its lines by the source, and a page being left cannot wait for it.
let source: { key: string; documentId: string; lines: readonly string[] | null } | null = null;

function note(): void {
  noted = readerPlace() ?? noted;
  if (!noted) return;
  const { documentId } = noted;
  const key = documentRevisionKey(documentId);
  if (noted.lines || source?.key === key) return;
  const asked = source = { key, documentId, lines: source?.documentId === documentId ? source.lines : null };
  void documentSource(documentId).then(text => {
    if (text !== null) asked.lines = text.split("\n");
    else if (source === asked) source = null;
  });
}

function store(): void {
  const storage = presentationSessionStorage();
  const documentId = appState.previewMode.kind === "document" ? appState.selectedId : null;
  if (!storage) return;
  const place = readerPlace() ?? noted;
  try {
    if (!documentId || place?.documentId !== documentId) {
      // Not looked at on this page, as with Chat in front: what an earlier page kept still stands.
      if (!documentId || stored()?.document !== textHash(documentId)) storage.removeItem(PLACE_KEY);
      return;
    }
    const lines = place.lines ?? (source?.documentId === documentId ? source.lines : null);
    const line = lines && (place.leading === "source" ? place.source : place.rendered)(lines);
    if (lines && line !== null) storage.setItem(PLACE_KEY, JSON.stringify({ document: textHash(documentId), ...keepPlace(lines, line) }));
    else storage.removeItem(PLACE_KEY);
  } catch {
    // Storage off or full: the document opens at its top.
  }
}

function stored(): { document?: unknown } | null {
  try {
    return JSON.parse(presentationSessionStorage()?.getItem(PLACE_KEY) ?? "null") as { document?: unknown } | null;
  } catch {
    return null;
  }
}

/** The page's first document is on screen: go to where this tab left it. */
export function restoreTabPlace(documentId: string): void {
  const value = stored();
  const kept = readKeptPlace(value);
  if (kept && value?.document === textHash(documentId)) placeReader(documentId, lines => findPlace(lines, kept));
}

export function initTabPlace(): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  document.addEventListener("scroll", event => {
    if (event.target instanceof Element && !event.target.matches(".preview-shell, .preview-pane, body")) return;
    clearTimeout(timer);
    timer = setTimeout(note, REST_MS);
  }, { capture: true, passive: true });
  window.addEventListener("pagehide", store);
}
