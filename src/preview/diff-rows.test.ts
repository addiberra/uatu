import { expect, test } from "bun:test";

import { spokenDiffRow } from "./diff-rows";

test("a row says its change and its line number before its code", () => {
  expect(spokenDiffRow({ type: "change-addition", line: "4", otherLine: null })).toBe("Added, line 4: ");
  expect(spokenDiffRow({ type: "change-deletion", line: "3", otherLine: null })).toBe("Removed, old line 3: ");
});

test("an unchanged row says its old number only when it differs", () => {
  expect(spokenDiffRow({ type: "context", line: "1", otherLine: "1" })).toBe("Line 1: ");
  expect(spokenDiffRow({ type: "context", line: "10", otherLine: "6" })).toBe("Line 10, old line 6: ");
  expect(spokenDiffRow({ type: "context", line: "10", otherLine: null })).toBe("Line 10: ");
});
