import { describe, expect, test } from "bun:test";

import { blockSpans, headingLines } from "./source-map";

const lines = (text: string) => text.split("\n");

describe("headingLines", () => {
  test("front matter, fenced code and comments in it name no heading", () => {
    const source = lines("---\ntitle: x\n---\n# One\n\n```sh\n# Two\n```\n\n~~~~\n~~~\n## Two\n~~~~\n\n## Two");
    expect(headingLines("markdown", source, [{ level: 1, text: "One" }, { level: 2, text: "Two" }])).toEqual([4, 15]);
  });

  test("a repeated heading is told apart by its place", () => {
    const source = lines("## Setup\n\ntext\n\n## Setup");
    expect(headingLines("markdown", source, [{ level: 2, text: "Setup" }, { level: 2, text: "Setup" }])).toEqual([1, 5]);
  });

  test("markup, closing hashes, underlines and quotes", () => {
    const source = lines("Title\n=====\n\n## The `run` [command](x.md) ##\n\n> ### Quoted\n\n<h2 align=\"center\">Raw</h2>\n\n- a\n- b\n\n---");
    const headings = [{ level: 1, text: "Title" }, { level: 2, text: "The run command" }, { level: 3, text: "Quoted" }, { level: 2, text: "Raw" }];
    expect(headingLines("markdown", source, headings)).toEqual([1, 4, 6, 8]);
  });

  test("a heading the source does not name has no line, and its neighbours keep theirs", () => {
    const source = lines("# A\n\n## B");
    expect(headingLines("markdown", source, [{ level: 1, text: "A" }, { level: 3, text: "Made up" }, { level: 2, text: "B" }])).toEqual([1, null, 3]);
  });

  test("AsciiDoc sections, outside its delimited blocks", () => {
    const source = lines("= Guide\n\n----\n== Not one\n----\n\n== {product} start\n\n=== Deep");
    const headings = [{ level: 1, text: "Guide" }, { level: 2, text: "Uatu start" }, { level: 3, text: "Deep" }];
    expect(headingLines("asciidoc", source, headings)).toEqual([1, 7, 9]);
  });
});

test("blockSpans finds each diagram's lines, a repeated first line included", () => {
  const source = lines("a\n\n```mermaid\na --> b\n```\n\n- x\n  ```mermaid\n  a --> b\n  c --> d\n  ```");
  expect(blockSpans(source, ["a --> b", "a --> b\nc --> d", "gone"])).toEqual([{ start: 4, end: 4 }, { start: 9, end: 10 }, null]);
});
