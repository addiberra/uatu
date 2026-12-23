// Keyboard, touch and reading access to the sidebar's content: the search
// control, the panes menu, the filename filter, project search results, the
// Changed filter's empty state, Change Overview's height and target sizes.

import { expect, test, type APIRequestContext, type Locator, type Page } from "./fixtures";
import { revealTreeRow, treeRow } from "./tree-helpers";

test.afterEach(async ({ request }) => { await request.post("/__e2e/reset"); });

async function boot(page: Page, request: APIRequestContext, body: Record<string, unknown> = {}): Promise<void> {
  await request.post("/__e2e/reset", { data: { follow: false, ...body } });
  await page.goto("/");
  await expect(page.locator("#connection-state .connection-label")).toHaveText("Connected");
  await expect(page.locator("#document-count")).not.toHaveText("0");
}

// The height the pointer can hit a control over, its invisible hit area included.
async function hitHeight(target: Locator): Promise<number> {
  await target.evaluate(element => element.scrollIntoView({ block: "nearest" }));
  return target.evaluate(element => {
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    let height = 0;
    for (let y = Math.floor(box.top) - 20; y <= box.bottom + 20; y += 1) {
      const hit = document.elementFromPoint(x, y + 0.5);
      if (hit === element || element.contains(hit)) height += 1;
    }
    return height;
  });
}

test("a labelled search control opens and focuses the Search pane, which the default panes leave hidden", async ({ page, request }) => {
  await boot(page, request);
  await expect(page.locator('[data-pane-id="search"]')).toBeHidden();
  const control = page.getByRole("button", { name: "Search in files", exact: true });
  await expect(control).toBeVisible();
  await expect(control).toHaveAttribute("title", /Search in files \((⇧⌘F|Ctrl\+Shift\+F)\)/);
  await control.click();
  await expect(page.locator("#search-query")).toBeFocused();
});

test("the panes menu closes on Escape, giving focus back, and on a click outside", async ({ page, request }) => {
  await boot(page, request);
  const toggle = page.locator("#panels-toggle");
  const menu = page.locator("#panels-menu");
  await toggle.click();
  await menu.getByRole("checkbox", { name: "Git Log" }).press("Space");
  await expect(menu.getByRole("checkbox", { name: "Git Log" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(menu).toBeVisible();
  await page.locator(".preview-shell").click({ position: { x: 300, y: 300 } });
  await expect(menu).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

for (const view of ["all", "recent"] as const) {
  test(`from the filename filter in ${view}, Enter opens the first match and ArrowDown moves into the results`, async ({ page, request }) => {
    await boot(page, request);
    await page.locator(`#files-pane-filter-${view}`).click();
    const query = page.locator("#files-query");
    await query.fill("guides/setup");
    await query.press("Enter");
    await expect(page.locator("#preview-path")).toHaveText("guides/setup.md");
    await query.fill("diagram.md");
    await query.press("ArrowDown");
    const row = view === "all" ? treeRow(page, "diagram.md") : page.locator('#recent-files button[data-path="diagram.md"]');
    await expect(row).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#preview-path")).toHaveText("diagram.md");
  });
}

test("Changed counts changed files only, and an empty filter says so and offers all files", async ({ page, request }) => {
  await boot(page, request, { git: true, dirty: { "guides/setup.md": "# Setup\n\nEdited.\n" } });
  await revealTreeRow(page, "diagram.md");
  await treeRow(page, "diagram.md").click();
  await expect(page.locator("#preview-path")).toHaveText("diagram.md");
  await page.locator("#files-pane-filter-changed").click();
  // Only the uncommitted edit, not the branch's commits.
  await page.getByRole("button", { name: "Since last commit" }).click();
  // The open, unchanged file stays listed and is not counted.
  await expect(treeRow(page, "diagram.md")).toBeVisible();
  await expect(page.locator("#document-count")).toHaveAccessibleName("1 file");
  await page.locator("#files-query").fill("README");
  await expect(page.locator("#tree-empty-message")).toContainText("No changed files match “README”.");
  await page.getByRole("button", { name: "Search all files" }).click();
  await expect(page.locator("#files-pane-filter-all")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#files-query")).toBeFocused();
  await expect(treeRow(page, "README.md")).toBeVisible();
  await page.locator("#files-query").fill("no such file");
  await expect(page.locator("#tree-empty-message")).toHaveText("No files match “no such file”.");
});

test("search result headings line up with their hits, and each hit names its file", async ({ page, request }) => {
  await boot(page, request);
  await page.locator("#sidebar-search").click();
  await page.locator("#search-query").fill("setup");
  const hit = page.locator(".search-hit").first();
  await expect(hit).toBeVisible();
  await expect(hit).toHaveAccessibleName(/^\S+\.\w+, line \d+: /);
  const lefts = await page.locator(".search-file").first().evaluate(file => ({
    heading: file.querySelector(".search-file-name")!.getBoundingClientRect().left - file.getBoundingClientRect().left,
  }));
  expect(lefts.heading).toBeLessThan(12);
  expect(await hitHeight(hit)).toBeGreaterThanOrEqual(24);
  await page.locator("#search-query").press("Enter");
  await expect(page.locator("#preview-path")).not.toBeEmpty();
});

test("Change Overview shows all of its content at its own height", async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await boot(page, request, { git: true });
  await expect(page.locator("#change-overview .compare-anchor")).toBeVisible();
  await expect.poll(() => page.locator("#change-overview").evaluate(body => body.scrollHeight - body.clientHeight)).toBeLessThanOrEqual(0);
});

test("sidebar controls have at least 24px hit areas and no text under 11px", async ({ page, request }) => {
  await boot(page, request, { git: true });
  for (const selector of ["#connection-state", '[data-pane-collapse="files"]', "#files-pane-filter-changed", "#files-query", "#sidebar-search"]) {
    expect(await hitHeight(page.locator(selector)), selector).toBeGreaterThanOrEqual(24);
  }
  const small = await page.locator(".sidebar").evaluate(sidebar => [...sidebar.querySelectorAll("*")]
    .filter(element => element.getClientRects().length > 0 && [...element.childNodes].some(node => node.nodeType === 3 && node.textContent!.trim())
      && parseFloat(getComputedStyle(element).fontSize) < 11)
    .map(element => element.textContent!.trim()));
  expect(small).toEqual([]);
});

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("search is offered in the Files tab, and its controls and hits are 44px", async ({ page, request }) => {
    await boot(page, request);
    await page.getByRole("tab", { name: "Files" }).tap();
    for (const selector of ["#sidebar-search", "#panels-toggle", "#files-pane-filter-changed", "#files-query-toggle", '[data-pane-hide="files"]', "#connection-state"]) {
      expect(await hitHeight(page.locator(selector)), selector).toBeGreaterThanOrEqual(44);
    }
    await page.locator("#sidebar-search").tap();
    await expect(page.locator("#search-query")).toBeFocused();
    await page.locator("#search-query").fill("setup");
    const hit = page.locator(".search-hit").first();
    await expect(hit).toBeVisible();
    expect(await hitHeight(hit)).toBeGreaterThanOrEqual(44);
  });
});
