// The Preview's own controls: one chooser for every view, both panes kept on
// the same section, controls that hold their places and are large enough, and
// what falls back when the preview has no room.

import type { APIRequestContext, Locator, Page } from "@playwright/test";

import { expect, standardBeforeEach, test, waitForPreviewToSettle } from "./fixtures";
import { DUO, PHONE, onDisplay } from "./foldable-helpers";
import { expectViewerOpen } from "./media-viewer-helpers";
import { chooseLayout } from "./view-helpers";

const SECTIONS = 12;
const LONG = [
  "# Long",
  "",
  "```sh",
  "# Section 7",
  "```",
  "",
  ...Array.from({ length: SECTIONS }, (_, section) => [
    `## Section ${section}`,
    "",
    ...Array.from({ length: 8 }, (_, line) => `Paragraph ${line} of section ${section}, long enough that Rendered breaks it over several lines while Source keeps it on one, so the two panes never have the same height for the same text.\n`),
  ]).flat(),
].join("\n");

const DIAGRAM = [
  "# Diagram",
  "",
  "The gateway is described in this paragraph.",
  "",
  "```mermaid",
  "flowchart LR",
  "  client[Client] --> gateway[Gateway]",
  "  gateway --> store[Store]",
  "```",
  "",
  ...Array.from({ length: 40 }, (_, line) => `Paragraph ${line}.\n`),
  "```mermaid",
  "flowchart LR",
  "  far[Faraway] --> end1[End]",
  "```",
  "",
].join("\n");

const WARNING = "Do not do this.";
const EXTRAS = {
  "long.md": LONG,
  "diagram-search.md": DIAGRAM,
  "alert.md": `# Alert\n\n> [!WARNING]\n> ${WARNING}\n`,
  "alert.adoc": `= Alert\n\nWARNING: ${WARNING}\n`,
};

async function open(page: Page, request: APIRequestContext, file: string, seed: Record<string, unknown> = {}): Promise<void> {
  await request.post("/__e2e/reset", { data: { extras: EXTRAS, ...seed } });
  await page.goto(`/${file}`);
  await expect(page.locator("#connection-state .connection-label")).toHaveText("Connected");
  await expect(page.locator("#preview-path")).toHaveText(file);
}

const wrapOn = (page: Page) => page.locator("#wrap-toggle");

const offset = async (pane: Locator, text: string, selector: string) => pane.evaluate((scroller, [wanted, within]) => {
  const match = [...scroller.querySelectorAll(within!)].find(node => node.textContent?.trim() === wanted);
  return match ? match.getBoundingClientRect().top - scroller.getBoundingClientRect().top : Number.NaN;
}, [text, selector]);

test.afterEach(async ({ request }) => {
  await request.post("/__e2e/reset");
});

test.describe("desktop", () => {
  test.beforeEach(async ({ page, request }) => {
    await standardBeforeEach(page, request);
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test("Both opens the arrangement last chosen", async ({ page, request }) => {
    await open(page, request, "long.md");
    await page.locator("#view-both").click();
    await expect(page.locator("#preview.is-split-h")).toBeVisible();
    await page.locator('[data-layout-value="split-v"]').click();
    await expect(page.locator("#preview.is-split-v")).toBeVisible();
    await page.locator("#view-rendered").click();
    await expect(page.locator("#preview")).not.toHaveClass(/is-split/);
    await expect(page.locator("#both-bar")).toBeHidden();
    await page.reload();
    await page.locator("#view-both").click();
    await expect(page.locator("#preview.is-split-v")).toBeVisible();
  });

  test("the chooser and the actions stay where they are from view to view", async ({ page, request }) => {
    await open(page, request, "long.md", { git: true, dirty: { "long.md": `${LONG}\nOne more line.\n` } });
    const places = () => page.evaluate(() => ["#view-rendered", "#view-diff", "#copy-source-action", "#outline-toggle"]
      .map(selector => {
        const rect = document.querySelector(selector)!.getBoundingClientRect();
        return [Math.round(rect.left), Math.round(rect.top)];
      }));
    await expect(page.locator("#view-rendered")).toHaveAttribute("aria-checked", "true");
    const before = await places();
    for (const view of ["both", "source", "diff"]) {
      await page.locator(`#view-${view}`).click();
      await expect(page.locator(`#view-${view}`)).toHaveAttribute("aria-checked", "true");
      await expect(page.locator("#wrap-toggle")).toBeVisible();
      expect(await places(), view).toEqual(before);
    }
  });

  test("side by side and Split give way when the outline or the window takes their room", async ({ page, request }) => {
    await open(page, request, "long.md", { git: true, dirty: { "long.md": `${LONG}\nOne more line.\n` } });
    // Room for two columns, but not for two columns and the outline.
    await page.locator("#sidebar-collapse").click();
    await page.setViewportSize({ width: 1100, height: 900 });
    await chooseLayout(page, "split-h");
    const stacked = page.locator('#preview.is-split-v, #preview[data-auto-stack="true"]');
    await expect(stacked).toHaveCount(0);
    await page.locator("#outline-toggle").click();
    await expect(page.locator("#document-outline")).toBeVisible();
    await expect(stacked).toHaveCount(1);
    await expect(page.locator(".uatu-layout-toolbar")).toBeHidden();
    await page.locator("#outline-toggle").click();
    await expect(stacked).toHaveCount(0);
    await expect(page.locator('[data-layout-value="split-h"]')).toHaveAttribute("aria-checked", "true");

    await page.locator("#view-diff").click();
    await page.locator('.uatu-diff-toolbar [data-style-value="split"]').click();
    await expect(page.locator('[data-diff-type="split"]')).toBeVisible();
    await page.setViewportSize({ width: 760, height: 900 });
    await expect(page.locator('[data-diff-type="single"]')).toBeVisible();
    await expect(page.locator(".uatu-diff-toolbar")).toBeHidden();
    await page.setViewportSize({ width: 1100, height: 900 });
    await expect(page.locator('[data-diff-type="split"]')).toBeVisible();
  });

  test("an outline entry brings both panes to its section, past the same words in a code block", async ({ page, request }) => {
    await page.setViewportSize({ width: 1900, height: 900 });
    await open(page, request, "long.md");
    await chooseLayout(page, "split-h");
    const [source, rendered] = [page.locator(".preview-pane-source"), page.locator(".preview-pane-rendered")];
    await page.locator("#outline-toggle").click();
    await page.locator(".uatu-outline-link", { hasText: "Section 7" }).click();
    await expect.poll(async () => Math.abs(await offset(rendered, "Section 7", "h2"))).toBeLessThan(80);
    await expect.poll(async () => Math.abs(await offset(source, "## Section 7", ".uatu-cl"))).toBeLessThan(80);
  });

  test("scrolling one pane takes the other to the same section until linking is turned off", async ({ page, request }) => {
    await open(page, request, "long.md");
    await chooseLayout(page, "split-h");
    const [source, rendered] = [page.locator(".preview-pane-source"), page.locator(".preview-pane-rendered")];
    const toggle = page.locator("#link-scroll-toggle");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    const wheelTo = async (pane: Locator, text: string, selector: string) => {
      const box = (await pane.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.wheel(0, await offset(pane, text, selector));
      await expect.poll(async () => Math.abs(await offset(pane, text, selector))).toBeLessThan(3);
    };
    await wheelTo(source, "## Section 5", ".uatu-cl");
    await expect.poll(async () => Math.abs(await offset(rendered, "Section 5", "h2"))).toBeLessThan(10);
    await wheelTo(rendered, "Section 2", "h2");
    await expect.poll(async () => Math.abs(await offset(source, "## Section 2", ".uatu-cl"))).toBeLessThan(10);

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    const kept = await rendered.evaluate(pane => pane.scrollTop);
    await wheelTo(source, "## Section 6", ".uatu-cl");
    expect(await rendered.evaluate(pane => pane.scrollTop)).toBe(kept);
    await page.reload();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  test("the outline is as tall as its headings, up to the preview's height", async ({ page, request }) => {
    await open(page, request, "alert.md");
    await page.locator("#outline-toggle").click();
    const panel = page.locator("#document-outline");
    await expect(panel).toBeVisible();
    expect((await panel.boundingBox())!.height).toBeLessThan(240);
    const long = Array.from({ length: 80 }, (_, index) => `## Heading ${index}\n`).join("\n");
    await request.post("/__e2e/reset", { data: { extras: { ...EXTRAS, "many.md": `# Many\n\n${long}` } } });
    await page.goto("/many.md");
    await page.locator("#outline-toggle").click();
    const box = (await panel.boundingBox())!;
    expect(box.height).toBeGreaterThan(600);
    expect(box.y + box.height).toBeLessThanOrEqual(900);
    expect(await page.locator(".uatu-outline-list").evaluate(list => list.scrollHeight > list.clientHeight)).toBe(true);
  });

  test("a search hit in a diagram's source marks the diagram, one in the text marks the text", async ({ page, request }) => {
    await open(page, request, "alert.md");
    const search = async (query: string) => {
      await page.keyboard.press("ControlOrMeta+Shift+f");
      await page.locator("#search-query").fill(query);
    };
    const hit = (line: number) => page.locator(".search-hit", { has: page.locator(".search-hit-line", { hasText: new RegExp(`^${line}$`) }) });
    const marked = page.locator(".mermaid.is-search-match");
    await search("Faraway");
    await page.locator(".search-hit").first().click();
    await expect(page.locator("#preview-path")).toHaveText("diagram-search.md");
    await expect(page.locator("#view-rendered")).toHaveAttribute("aria-checked", "true");
    await expect(marked).toBeInViewport();
    await expect(marked).toHaveCount(1);
    await expect(marked).toContainText("Faraway");

    await search("gateway");
    await expect(hit(3)).toBeVisible();
    await hit(3).click();
    await expect(marked).toHaveCount(0);
    await expect(page.locator("#view-rendered")).toHaveAttribute("aria-checked", "true");
    await expect.poll(() => page.evaluate(() => [...CSS.highlights.values()].flatMap(highlight => [...highlight]).map(range => (range as Range).toString().toLowerCase()))).toContain("gateway");
    await hit(8).click();
    await expect(marked).toContainText("Store");
  });

  test("an AsciiDoc admonition looks like the Markdown alert of its kind", async ({ page, request }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      const looks: unknown[] = [];
      for (const file of ["alert.md", "alert.adoc"]) {
        await open(page, request, file);
        const box = page.locator("#preview .markdown-alert, #preview .admonitionblock");
        await expect(box).toContainText(WARNING);
        looks.push(await box.evaluate(element => {
          const title = [...element.querySelectorAll<HTMLElement>("*")].find(node => node.children.length === 0 && /^warning$/i.test(node.textContent!.trim()))
            ?? element.querySelector<HTMLElement>(".icon")!;
          return { bar: getComputedStyle(element).borderLeftColor, width: getComputedStyle(element).borderLeftWidth, title: getComputedStyle(title).color };
        }));
      }
      expect(looks[1], colorScheme).toEqual(looks[0]);
    }
  });

  test("the page says it is loading until the file list arrives", async ({ page, request }) => {
    await request.post("/__e2e/reset", { data: { extras: EXTRAS } });
    // Every title the page ever shows, from its first frame.
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(window, { seenTitles: seen });
      new MutationObserver(() => {
        const title = document.querySelector("#preview-title")?.textContent?.trim();
        if (title && seen.at(-1) !== title) seen.push(title);
      }).observe(document, { childList: true, subtree: true, characterData: true });
    });
    await page.goto("/alert.md");
    await expect(page.locator("#preview-title")).toHaveText("Alert");
    const seen = await page.evaluate(() => (window as unknown as { seenTitles: string[] }).seenTitles);
    expect(seen[0]).toBe("Loading…");
    expect(seen).not.toContain("No document selected");
  });

  test("Wrap follows the kind of file in a narrow preview until the reader chooses", async ({ page, request }) => {
    const prose = `${LONG}\nOne more line, itself long enough to pass the edge of a narrow preview by a good way.\n`;
    await open(page, request, "long.md", { extras: { ...EXTRAS, "code.ts": `export const value = "${"x".repeat(200)}";\n` }, git: true, dirty: { "long.md": prose } });
    await page.locator("#view-source").click();
    await expect(wrapOn(page)).toHaveAttribute("aria-pressed", "false");
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(wrapOn(page)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#preview pre.is-wrapped")).toBeVisible();
    await page.locator("#view-diff").click();
    await expect(wrapOn(page)).toHaveAttribute("aria-pressed", "true");
    await page.goto("/code.ts");
    await expect(page.locator("#preview-path")).toHaveText("code.ts");
    await expect(wrapOn(page)).toHaveAttribute("aria-pressed", "false");

    // The reader's own choice holds for every file and width.
    await wrapOn(page).click();
    await wrapOn(page).click();
    await page.goto("/long.md");
    await expect(page.locator("#preview-path")).toHaveText("long.md");
    await expect(wrapOn(page)).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true });

  for (const [name, display] of Object.entries({ phone: PHONE, ...DUO })) {
    test(`every Preview control has 44px of its own and stays in one place: ${name}`, async ({ page, request }) => {
      await onDisplay(page, display);
      await open(page, request, "long.md", { git: true, dirty: { "long.md": `${LONG}\nOne more line.\n` } });
      if (await page.locator("#touch-tab-preview").isVisible()) await page.locator("#touch-tab-preview").tap();
      for (const view of ["rendered", "both", "source", "diff"]) {
        await page.locator(`#view-${view}`).tap();
        await expect(page.locator(`#view-${view}`)).toHaveAttribute("aria-checked", "true");
        if (view === "diff") await expect(page.locator(".uatu-diff-host")).toBeVisible();
        const problems = await page.evaluate(() => {
          const shown = [...document.querySelectorAll<HTMLElement>(".preview-header button, #both-bar button, .uatu-diff-toolbar button")]
            .filter(button => button.checkVisibility() && button.getClientRects().length > 0);
          const boxes = shown.map(button => ({ name: button.id || button.textContent!.trim(), box: button.getBoundingClientRect() }));
          const small = boxes.filter(({ box }) => box.width < 43.9 || box.height < 43.9).map(({ name, box }) => `${name} ${box.width}x${box.height}`);
          const shared = boxes.flatMap((one, index) => boxes.slice(index + 1)
            .filter(two => Math.min(one.box.right, two.box.right) - Math.max(one.box.left, two.box.left) > 1 && Math.min(one.box.bottom, two.box.bottom) - Math.max(one.box.top, two.box.top) > 1)
            .map(two => `${one.name} over ${two.name}`));
          return { count: shown.length, small, shared, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth };
        });
        expect(problems.count).toBeGreaterThan(4);
        expect({ ...problems, count: 0 }, view).toEqual({ count: 0, small: [], shared: [], sideways: false });
      }
    });
  }

  test("a diagram shows the way into the viewer before it is touched", async ({ page, request }) => {
    await onDisplay(page, PHONE);
    await open(page, request, "diagram-search.md");
    await waitForPreviewToSettle(page);
    const expand = page.locator(".media-zoom-frame", { has: page.locator(".mermaid-trigger") }).first().locator('[data-zoom-action="expand"]').first();
    await expect(expand).toBeVisible();
    const box = (await expand.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.9);
    await expand.tap();
    await expectViewerOpen(page);
  });

  test("the metadata card's heading and a code block's Copy take a tap across 44px", async ({ page, request }) => {
    await onDisplay(page, PHONE);
    const extras = { ...EXTRAS, "facts.md": "---\ntitle: Facts\nauthor: Nobody\n---\n\n# Facts\n\n```sh\necho one\necho two\necho three\n```\n" };
    await open(page, request, "facts.md", { extras });
    expect((await page.locator(".metadata-card-summary").boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
    const missed = await page.locator("#preview .code-copy").evaluate(button => {
      const block = button.closest("pre")!.getBoundingClientRect();
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      return [0.5, 22, 43.5].filter(down => !button.contains(document.elementFromPoint(x, block.top + down)));
    });
    expect(missed).toEqual([]);
  });

  test("the text-size steps open under Aa and close on a tap elsewhere", async ({ page, request }) => {
    await onDisplay(page, PHONE);
    await open(page, request, "long.md");
    const aa = page.locator("#preview-text-size");
    const steps = page.locator("#preview-text-steps");
    await expect(steps).toBeHidden();
    await aa.tap();
    await expect(steps).toBeVisible();
    await page.locator("#preview-text-increase").tap();
    await page.locator("#preview-text-increase").tap();
    await expect(steps).toBeVisible();
    const box = (await steps.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(PHONE.viewport.width);
    await page.locator("#preview h1").tap();
    await expect(steps).toBeHidden();
  });
});
