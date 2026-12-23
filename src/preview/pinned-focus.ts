// Tab to a control in the pinned header or in the find bar leaves the document
// where it is. The scroll margins there (styles.css) say so to Chromium and to
// whatever brings a control into view; WebKit's focus does not read them, and
// scrolls the control clear of the room reserved for the header it is in.

import { previewScrollRoot } from "../shell/preview-scroll-root";

const PINNED = ".preview-header, #preview-find-slot";

export function initPinnedFocus(): void {
  document.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const root = previewScrollRoot();
    const top = root.scrollTop;
    // Before the next paint, once the focus has moved.
    requestAnimationFrame(() => {
      if (root.scrollTop !== top && document.activeElement?.closest(PINNED)) root.scrollTop = top;
    });
  }, true);
}
