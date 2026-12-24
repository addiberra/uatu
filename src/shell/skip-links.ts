// The first stops of the page's Tab order: one link per surface, shown while
// focused (index.html, `.skip-links`). Each brings its surface on screen the
// way its own control does and puts focus in it.

import { revealPane } from "../sidebar/panes";
import { expandChatPanel, showWork } from "../chat/surface";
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

const TARGETS: Record<string, () => void> = {
  files() {
    if (uiMode() === "touch") setActiveTab("files");
    else setSidebarCollapsed(false);
    revealPane("files");
    focusFirst("#files-query", "#files-pane-filter [aria-checked=true]", "#panels-toggle");
  },
  preview() {
    showWork();
    revealPreviewSurface();
    focusPreview();
  },
  chat() {
    if (uiMode() === "touch") setActiveTab("chat");
    else expandChatPanel();
    focusFirst("#chat-input", "#chat-surface");
  },
  // The terminal's own shortcut handler lives behind its toggle.
  terminal() {
    const shown = document.querySelector<HTMLElement>("#terminal-panel:not([hidden]):not([data-display=minimized])");
    if (uiMode() === "touch") setActiveTab("terminal");
    else if (shown) shown.querySelector<HTMLElement>(".terminal-pane[data-active] textarea")?.focus({ preventScroll: true });
    else document.getElementById("terminal-toggle")?.click();
  },
  // The switcher's own opener that is on screen, which gets the focus back
  // when it closes. Shown only on a page served through a Hub.
  workspaces() {
    const opener = [...document.querySelectorAll<HTMLElement>("#hub-toggle, #rail-switcher, #switcher-button")]
      .find(element => element.getClientRects().length > 0);
    opener?.focus({ preventScroll: true });
    opener?.click();
  },
};

// The collapsed rail's Files button. No text field takes focus on a touch
// screen, where that would bring up the keyboard.
function showFiles(): void {
  revealPane("files");
  setSidebarCollapsed(false);
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  focusFirst(...(coarse ? [] : ["#files-query"]), "#files-pane-filter [aria-checked=true]");
}

export function initSkipLinks(): void {
  document.querySelector("#rail-files")?.addEventListener("click", showFiles);
  const onClick = (event: Event) => {
    const target = (event.target as Element).closest<HTMLElement>("[data-skip-to]")?.dataset.skipTo;
    if (!target) return;
    // The switcher closes on a click outside it, which this one would be.
    if (target === "workspaces") event.stopPropagation();
    TARGETS[target]?.();
  };
  document.querySelector(".skip-links")?.addEventListener("click", onClick);
  // An empty workspace's Preview offers Chat and Terminal (preview/empty.ts).
  document.querySelector("#preview")?.addEventListener("click", event => {
    if ((event.target as Element).closest(".new-workspace-actions")) onClick(event);
  });
}
