import { describe, expect, test } from "bun:test";

import { shortcutsHtml } from "./shortcuts";

describe("shortcutsHtml", () => {
  test("names each platform's keys", () => {
    expect(shortcutsHtml({ mac: false, terminal: true })).toContain("<dt>Search in files</dt><dd>Ctrl+Shift+F</dd>");
    expect(shortcutsHtml({ mac: true, terminal: true })).toContain("<dt>Search in files</dt><dd>⇧⌘F</dd>");
  });

  test("leaves the terminal's out where there is none", () => {
    expect(shortcutsHtml({ mac: false, terminal: true })).toContain("Split the terminal");
    expect(shortcutsHtml({ mac: false, terminal: false })).not.toContain("the terminal</dt>");
  });
});
