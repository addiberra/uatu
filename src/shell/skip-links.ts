// The first stops of the page's Tab order: one link per surface, shown while
// focused (index.html, `.skip-links`). Each brings its surface on screen the
// way its own control does and puts focus in it.

import { setChatPanelOpen, isChatPanelOpen } from "../chat/surface";
import { focusPreview, setSidebarCollapsed } from "./sidebar-visibility";
import { revealPreviewSurface, setActiveTab } from "./tab-bar";
import { uiMode } from "./ui-mode";

function focusFirst(...selectors: string[]): void {
  for (const selector of selectors) {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element || element.getClientRects().length === 0) continue;
    element.focus({ preventScroll: true });
    if (document.activeElement === element) return;
  }
}

// A desktop terminal filling the work area covers Preview and Chat.
function leaveFullscreenTerminal(): void {
  if (uiMode() !== "touch") document.querySelector<HTMLElement>("#terminal-panel[data-display=fullscreen]:not([hidden]) #terminal-fullscreen")?.click();
}

const TARGETS: Record<string, () => void> = {
  files() {
    if (uiMode() === "touch") setActiveTab("files");
    else setSidebarCollapsed(false);
    focusFirst("#files-query", "#files-pane-filter [aria-checked=true]", "#panels-toggle");
  },
  preview() {
    leaveFullscreenTerminal();
    revealPreviewSurface();
    focusPreview();
  },
  chat() {
    if (uiMode() === "touch") setActiveTab("chat");
    else {
      leaveFullscreenTerminal();
      if (!isChatPanelOpen()) setChatPanelOpen(true);
    }
    focusFirst("#chat-input", "#chat-surface");
  },
  // The terminal's own shortcut handler lives behind its toggle.
  terminal() {
    const shown = document.querySelector<HTMLElement>("#terminal-panel:not([hidden]):not([data-display=minimized])");
    if (uiMode() === "touch") setActiveTab("terminal");
    else if (shown) shown.querySelector<HTMLElement>(".terminal-pane[data-active] textarea")?.focus({ preventScroll: true });
    else document.getElementById("terminal-toggle")?.click();
  },
};

export function initSkipLinks(): void {
  const onClick = (event: Event) => {
    const target = (event.target as Element).closest<HTMLElement>("[data-skip-to]")?.dataset.skipTo;
    if (target) TARGETS[target]?.();
  };
  document.querySelector(".skip-links")?.addEventListener("click", onClick);
  // An empty workspace's Preview offers Chat and Terminal (preview/empty.ts).
  document.querySelector("#preview")?.addEventListener("click", event => {
    if ((event.target as Element).closest(".new-workspace-actions")) onClick(event);
  });
}
