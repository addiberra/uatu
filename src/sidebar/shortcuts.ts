// The app's keyboard shortcuts in one short list, opened from the sidebar's
// header. It states what other modules handle: find/shortcut.ts, terminal/panel.ts,
// preview/diff-navigation.ts, shell/skip-links.ts and the Composer.

import { escapeHtml } from "../shared/html";

const SHORTCUTS: readonly { does: string; keys: string; mac?: string; terminal?: true }[] = [
  { does: "Search in files", keys: "Ctrl+Shift+F", mac: "⇧⌘F" },
  { does: "Find in the document, chat or terminal", keys: "Ctrl+F", mac: "⌘F" },
  { does: "Next or previous match, while Find is open", keys: "Ctrl+G, Ctrl+Shift+G", mac: "⌘G, ⇧⌘G" },
  { does: "From a filter to its list, or open the first match", keys: "↓, Enter" },
  { does: "Next or previous change", keys: "F7, Shift+F7", mac: "F7, ⇧F7" },
  { does: "Show or hide the terminal", keys: "Ctrl+`", mac: "⌃`", terminal: true },
  { does: "Split the terminal", keys: "Ctrl+Shift+`", mac: "⌃⇧`", terminal: true },
  { does: "Leave the terminal", keys: "Ctrl+Shift+↑", mac: "⇧⌘↑", terminal: true },
  { does: "Send, or steer a working agent that supports it", keys: "Enter" },
  { does: "Queue a message while the agent works", keys: "Alt+Enter", mac: "⌥Enter" },
  { does: "Jump to a surface or another workspace, from the top of the page", keys: "Tab" },
];

export function shortcutsHtml(options: { mac: boolean; terminal: boolean }): string {
  const rows = SHORTCUTS.filter(shortcut => options.terminal || !shortcut.terminal)
    .map(shortcut => `<div><dt>${escapeHtml(shortcut.does)}</dt><dd>${(options.mac ? shortcut.mac ?? shortcut.keys : shortcut.keys).split(", ").map(keys => `<kbd>${escapeHtml(keys)}</kbd>`).join(" ")}</dd></div>`);
  return `<section class="panels-shortcuts" aria-label="Keyboard shortcuts"><h3>Keyboard shortcuts</h3><dl>${rows.join("")}</dl></section>`;
}
