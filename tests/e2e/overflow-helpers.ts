// The one look of a line that goes on past an edge, in Chat, a document, Source
// and a diff: a line in the subtle text colour at the cut.

import type { Locator, Page } from "@playwright/test";

import { paintedColour } from "./foldable-helpers";

/** What is painted at the block's right edge, `up` px above its bottom: clear of its text, or of a scrollbar's room. */
export async function cutColour(page: Page, block: Locator, up = 5): Promise<string> {
  await block.evaluate(element => element.scrollIntoView({ block: "center" }));
  const point = await block.evaluate((element, up) => {
    const box = element.getBoundingClientRect();
    return { x: Math.floor(box.left + element.clientLeft + element.clientWidth) - 2, y: Math.floor(Math.min(box.top + element.clientTop + element.clientHeight, innerHeight) - up) };
  }, up);
  // Chat's cue is a scroll-driven animation, which "disabled" would take away.
  return paintedColour(page, point.x, point.y, "allow");
}

/** `--text-subtle` as the browser computes it. */
export function subtle(page: Page): Promise<string> {
  return page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.color = "var(--text-subtle)";
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  });
}
