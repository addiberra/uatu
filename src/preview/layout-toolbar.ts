// The inline Single / Side by side / Stacked chooser that sits above
// `#preview` inside `.preview-shell`. Kept free of `appState` and module-level
// DOM lookups so the mount-in-place contract can be unit tested; `layout.ts`
// supplies the elements, the current layout, and the click handler.
//
// The toolbar is created once and then only *updated* on later renders. Every
// document render (a layout switch completing, a live reload of the open file)
// calls `ensureLayoutToolbar`. When that used to remove and rebuild the
// toolbar, a render landing between a click's mousedown and mouseup left the
// two events on different buttons, the browser fired no click, and the user's
// layout choice was silently dropped.

import { attachRadioKeys, syncRadioTabStop } from "../shared/radio-group";
import type { ViewLayout } from "../shared/types";

export const LAYOUT_TOOLBAR_SEGMENTS: ReadonlyArray<{ value: ViewLayout; label: string; name: string; title: string }> = [
  { value: "single", label: "Single", name: "Single view", title: "Show one view, Rendered or Source" },
  { value: "split-h", label: "Side by side", name: "Side by side, Source and Rendered", title: "Show Source and Rendered side by side" },
  { value: "split-v", label: "Stacked", name: "Stacked, Source above Rendered", title: "Show Source above Rendered" },
];

// Build the chooser: a small segmented pill with text labels and an
// "is-active" segment, mirroring the .uatu-diff-toolbar pattern.
export function renderLayoutToolbar(
  doc: Document,
  current: ViewLayout,
  onSelect: (next: ViewLayout) => void,
  sideBySideFits = true,
): HTMLElement {
  const toolbar = doc.createElement("div");
  toolbar.className = "uatu-layout-toolbar";
  toolbar.setAttribute("role", "radiogroup");
  toolbar.setAttribute("aria-label", "Show Source and Rendered");

  for (const segment of LAYOUT_TOOLBAR_SEGMENTS) {
    if (segment.value === "split-h") {
      // The two choices after it say how, this says what. Each radio's own
      // name has it too, so it is not read out again.
      const caption = doc.createElement("span");
      caption.className = "uatu-layout-toolbar-caption";
      caption.setAttribute("aria-hidden", "true");
      caption.textContent = "Source + Rendered:";
      toolbar.appendChild(caption);
    }
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "uatu-layout-toolbar-segment";
    button.setAttribute("role", "radio");
    button.setAttribute("data-layout-value", segment.value);
    button.setAttribute("aria-label", segment.name);
    button.title = segment.title;
    button.textContent = segment.label;
    button.addEventListener("click", () => onSelect(segment.value));
    toolbar.appendChild(button);
  }

  attachRadioKeys(toolbar);
  syncLayoutToolbar(toolbar, current, sideBySideFits);
  return toolbar;
}

// The layout on screen: a stored side-by-side is shown stacked while the
// preview is too narrow for it (see layout.ts).
export function shownLayout(current: ViewLayout, sideBySideFits: boolean): ViewLayout {
  return current === "split-h" && !sideBySideFits ? "split-v" : current;
}

// Reflect `current` on an existing toolbar's segments without touching the
// elements themselves. Side by side is offered only where it fits.
export function syncLayoutToolbar(toolbar: HTMLElement, current: ViewLayout, sideBySideFits = true): void {
  const shown = shownLayout(current, sideBySideFits);
  for (const button of toolbar.querySelectorAll<HTMLElement>(".uatu-layout-toolbar-segment")) {
    const value = button.getAttribute("data-layout-value");
    button.toggleAttribute("hidden", value === "split-h" && !sideBySideFits);
    const isActive = value === shown;
    button.setAttribute("aria-checked", String(isActive));
    button.classList.toggle("is-active", isActive);
  }
  syncRadioTabStop(toolbar);
}

// Ensure the toolbar exists (or doesn't) as the sibling directly above
// `preview`. An existing toolbar is updated in place, never replaced.
export function ensureLayoutToolbar(
  shell: HTMLElement,
  preview: HTMLElement,
  show: boolean,
  current: ViewLayout,
  onSelect: (next: ViewLayout) => void,
  sideBySideFits = true,
): void {
  const existing = shell.querySelector<HTMLElement>(".uatu-layout-toolbar");
  if (!show) {
    existing?.remove();
    return;
  }
  if (existing) {
    syncLayoutToolbar(existing, current, sideBySideFits);
    if (existing.nextElementSibling !== preview) {
      shell.insertBefore(existing, preview);
    }
    return;
  }
  shell.insertBefore(renderLayoutToolbar(shell.ownerDocument, current, onSelect, sideBySideFits), preview);
}
