// The Hub's own pages: the dashboard's row actions and dialogs, the login
// form after a refusal, and what Settings and Add workspace name and offer.
import { mkdir, mkdtemp, realpath, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type { Locator, Page } from "@playwright/test";

import { chooseMore, test, expect } from "./hub-fixtures";
import { captureScreenshot } from "./evidence";

test.use({ hubWorkspaces: ["alpha", "beta", "gamma"], hubCredentials: true, hubWorktrees: true });

// WCAG contrast of an element's text against its own background, or the
// nearest ancestor's when it is transparent. A canvas turns any CSS colour
// syntax into numbers.
async function contrast(locator: Locator): Promise<number> {
  return locator.evaluate(element => {
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgba = (color: string) => {
      context.clearRect(0, 0, 1, 1); context.fillStyle = color; context.fillRect(0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data;
    };
    const luminance = (data: Uint8ClampedArray) => {
      const [r, g, b] = [data[0]!, data[1]!, data[2]!].map(value => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    let node: Element | null = element;
    let background = rgba("transparent");
    while (node && background[3] === 0) { background = rgba(getComputedStyle(node).backgroundColor); node = node.parentElement; }
    if (background[3] === 0) background = rgba(getComputedStyle(document.documentElement).backgroundColor);
    const [a, b] = [luminance(rgba(getComputedStyle(element).color)), luminance(background)];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
}

const section = (page: Page, name: string) => page.locator("section.dashboard-repository", { has: page.getByRole("heading", { name, exact: true }) });

for (const size of [{ name: "desktop", width: 1440, height: 900 }, { name: "phone", width: 390, height: 844 }]) {
  test(`${size.name}: the dashboard leads with Open, and asks in its own dialogs`, async ({ hub, hubContext }, info) => {
    const page = await hubContext.newPage();
    await page.setViewportSize(size);
    page.on("dialog", dialog => { throw new Error(`native dialog: ${dialog.message()}`); });
    await page.goto(`${hub.origin}/`);
    const alpha = section(page, "alpha");
    const open = alpha.getByRole("button", { name: "Open alpha", exact: true });
    await expect(open).toHaveClass(/primary/);
    // Name, Open and Stop share the first line; Add worktree and More, the
    // heading's. Rare actions are in More alone.
    const middle = async (locator: Locator) => { const box = (await locator.boundingBox())!; return box.y + box.height / 2; };
    const link = alpha.getByRole("link", { name: "alpha: main (main checkout)", exact: true });
    await expect(link).toHaveText("main");
    expect(Math.abs(await middle(link) - await middle(open))).toBeLessThan(4);
    const more = alpha.getByRole("button", { name: "More actions for alpha", exact: true });
    expect(Math.abs(await middle(more) - await middle(alpha.getByRole("button", { name: "Add worktree to alpha", exact: true })))).toBeLessThan(2);
    await expect(alpha.getByRole("button", { name: /^(Rename|Remove)/ })).toHaveCount(0);
    expect((await alpha.boundingBox())!.height).toBeLessThan(size.width < 600 ? 210 : 160);
    // A row's text keeps a readable width beside or above its actions.
    expect((await alpha.locator(".row[data-workspace] .row-main").boundingBox())!.width).toBeGreaterThan(size.width < 600 ? 280 : 250);
    const tops = await page.locator(".hub-nav :is(a, button)").evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().top)));
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(10);
    // The masthead leaves the first row well above the fold.
    expect((await alpha.boundingBox())!.y).toBeLessThan(size.width < 600 ? 260 : 220);
    await captureScreenshot(page, info, `dashboard-${size.name}`);

    await alpha.getByRole("button", { name: "Stop alpha", exact: true }).click();
    const stop = page.getByRole("dialog", { name: 'Stop workspace "alpha"?' });
    await expect(stop.getByRole("button", { name: "Cancel", exact: true })).toBeFocused();
    await expect(stop).not.toContainText("shell");
    await page.keyboard.press("Escape");
    await expect(stop).toHaveCount(0);
    await expect(open).toBeVisible();

    // By keyboard: More opens on its first item, Escape comes back to it.
    await more.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "Rename workspace", exact: true })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(more).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    const rename = page.getByRole("dialog", { name: 'Rename workspace "alpha"' });
    const field = rename.getByLabel("Workspace name");
    await expect(field).toBeFocused();
    await field.fill("alpha docs");
    await page.keyboard.press("Enter");
    await expect(section(page, "alpha docs")).toBeVisible();
    // The repainted row gives the keyboard its control back.
    await expect(section(page, "alpha docs").getByRole("button", { name: "More actions for alpha docs", exact: true })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // The worker's hub keeps a new name between tests.
    const back = await hubContext.request.post(`${hub.origin}/api/hub/workspaces/alpha/display-name`, { headers: { Origin: hub.origin }, data: { displayName: "alpha" } });
    expect(back.ok(), await back.text()).toBe(true);
  });
}

test("stopping, starting and removing by keyboard keep the user's place, and a start asks nothing about credentials", async ({ hub, hubContext }) => {
  const page = await hubContext.newPage();
  await page.goto(`${hub.origin}/`);
  const said = page.locator("#hub-announcement");
  const gammaPath = hub.workspaces.find(workspace => workspace.id === "gamma")!.path;
  await page.getByRole("button", { name: "Stop gamma", exact: true }).focus();
  await page.keyboard.press("Enter");
  const stop = page.getByRole("dialog", { name: 'Stop workspace "gamma"?' });
  await expect(stop.getByRole("button", { name: "Cancel", exact: true })).toBeFocused();
  // The confirmed button is the workspace page's: filled, white on red.
  const confirm = stop.getByRole("button", { name: "Stop workspace", exact: true });
  expect(await confirm.evaluate(node => [getComputedStyle(node).backgroundColor, getComputedStyle(node).color])).toEqual(["rgb(209, 36, 47)", "rgb(255, 255, 255)"]);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  // The folded repository's Start, beside its summary.
  const start = page.getByRole("button", { name: "Start gamma", exact: true });
  await expect(start).toBeFocused();
  await expect(said).toHaveText("gamma stopped");
  await expect(start).toHaveCSS("outline-style", "solid");

  // The row says it has no credentials and links to where they are assigned.
  await page.locator('[data-disclosure="gamma-inactive"] > summary').click();
  await expect(section(page, "gamma")).toContainText("No credentials assigned");
  await page.getByRole("link", { name: "Assign credentials to gamma", exact: true }).click();
  await expect(page).toHaveURL(`${hub.origin}/settings?assign=gamma#workspace-assignments`);
  const workspace = page.locator(".workspace-assignment-form select").first();
  await expect(workspace).toHaveValue("gamma");
  await expect(workspace).toBeFocused();
  await expect(workspace).toBeInViewport();

  // The stopped page says the same, with the same link, and starts at once.
  await page.goto(`${hub.origin}/s/gamma/`);
  await expect(page.getByText("No credentials are assigned to it")).toBeVisible();
  await expect(page.getByRole("link", { name: "Assign credentials", exact: true })).toHaveAttribute("href", "/settings?assign=gamma#workspace-assignments");
  for (const name of ["Dashboard", "Settings"]) await expect(page.getByRole("link", { name, exact: true })).toHaveCSS("border-top-style", "solid");

  // A failed start leaves the user on Start, with the reason in the row.
  await page.goto(`${hub.origin}/`);
  await page.route(url => url.pathname === "/api/hub/sessions/gamma/start", route => route.fulfill({ status: 500, json: { error: "no free port" } }), { times: 1 });
  await start.focus();
  await page.keyboard.press("Enter");
  await expect(section(page, "gamma").getByRole("alert")).toHaveText("no free port");
  await expect(section(page, "gamma").getByRole("button", { name: "Start gamma", exact: true })).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Removing takes the row away: focus goes to the list it was in.
  await chooseMore(section(page, "gamma"), "Remove from UatuCode");
  await page.getByRole("dialog").getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(section(page, "gamma").getByRole("button", { name: "More actions for gamma", exact: true })).toBeFocused();
  await chooseMore(section(page, "gamma"), "Remove from UatuCode");
  await page.getByRole("dialog").getByRole("button", { name: "Remove from UatuCode", exact: true }).click();
  await expect(page.getByRole("button", { name: "Start gamma", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Inactive", exact: true })).toBeFocused();
  // The worker's hub resets every workspace it started with, this one too.
  const back = await hubContext.request.post(`${hub.origin}/api/hub/workspaces`, { headers: { Origin: hub.origin }, data: { path: gammaPath } });
  expect(back.ok(), await back.text()).toBe(true);
});

test.describe("touch", () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  for (const width of [390, 820]) {
    test(`${width}px: every action is a finger's size, and Stop keeps its distance from Open`, async ({ hub, hubContext }) => {
      const page = await hubContext.newPage();
      await page.setViewportSize({ width, height: 844 });
      for (const address of ["/", "/clone", "/settings"]) {
        await page.goto(`${hub.origin}${address}`);
        await expect(page.getByText("Loading…").filter({ visible: true })).toHaveCount(0);
        const small = await page.locator("main :is(button, summary, select, a[href]):visible").evaluateAll(nodes => nodes
          .map(node => ({ name: node.getAttribute("aria-label") || node.textContent, box: node.getBoundingClientRect() }))
          .filter(({ box }) => box.height < 44 || box.width < 44).map(({ name, box }) => `${name} ${box.width}x${box.height}`));
        expect(small, address).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), address).toBe(true);
      }
      await page.goto(`${hub.origin}/`);
      const open = (await page.getByRole("button", { name: "Open beta", exact: true }).boundingBox())!;
      const stop = (await page.getByRole("button", { name: "Stop beta", exact: true }).boundingBox())!;
      expect(stop.x - (open.x + open.width)).toBeGreaterThanOrEqual(12);
    });
  }
});

test("Add workspace goes straight to a typed folder, up by its whole row, and creates without asking twice", async ({ hub, hubContext }, info) => {
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), "uatu-hub-add-")));
  await mkdir(path.join(root, "nested"));
  const page = await hubContext.newPage();
  try {
    await page.goto(`${hub.origin}/clone`);
    const folder = page.getByLabel("Folder path", { exact: true });
    await expect(folder).not.toHaveValue("");
    const start = await folder.inputValue();
    // A path that is not there changes nothing but the message.
    await folder.fill(path.join(root, "absent"));
    await page.keyboard.press("Enter");
    await expect(page.locator("#browser-error")).toContainText("cannot read directory");
    await expect(folder).toHaveValue(path.join(root, "absent"));
    await expect(page.locator("[data-browse-target]").first()).toHaveText(start);
    await folder.fill(path.join(root, "nested"));
    await page.keyboard.press("Enter");
    await expect(page.locator("#browser-error")).toBeHidden();
    await expect(page.locator("[data-browse-target]").first()).toHaveText(path.join(root, "nested"));

    // An empty folder says so, and is itself what can be added.
    const browser = page.locator("#browser");
    await expect(browser).toContainText("No folders in here.");
    await browser.getByRole("button", { name: "Add this folder: nested", exact: true }).click();
    const adding = page.getByRole("dialog", { name: "Add workspace", exact: true });
    await expect(adding).toContainText(path.join(root, "nested"));
    await expect(adding.getByLabel("Workspace name")).toHaveValue("nested");
    await adding.getByRole("button", { name: "Cancel", exact: true }).click();

    // The far end of the row, well away from its words.
    const up = page.getByRole("link", { name: "Parent folder", exact: true });
    const box = (await up.boundingBox())!;
    expect(box.width).toBeGreaterThan(600);
    await up.click({ position: { x: box.width - 10, y: box.height / 2 } });
    await expect(folder).toHaveValue(root);
    await expect(up).toBeFocused();
    await expect(page.locator("#hub-announcement")).toHaveText(`Showing ${root}, 1 folder`);
    // Into a folder and out again by keyboard.
    await page.getByRole("link", { name: "nested", exact: true }).press("Enter");
    await expect(folder).toHaveValue(path.join(root, "nested"));
    await page.keyboard.press("Enter");
    await expect(folder).toHaveValue(root);
    // Removing a folder looks quieter than adding it.
    await expect(page.getByRole("button", { name: "Remove folder nested", exact: true })).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");

    // The credential notice belongs to Clone, whose fields it is about.
    const clone = page.getByRole("region", { name: "Clone a repository", exact: true });
    await expect(clone.locator("[data-shared-uid-warning]")).toBeVisible();
    await expect(page.locator("[data-shared-uid-warning]")).toHaveCount(1);
    await captureScreenshot(page, info, "add-workspace-folder");

    // The typed name is not asked for again; Enter creates.
    await page.getByLabel("New folder name").fill("atlas demo");
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Create workspace", exact: true });
    await expect(dialog).toContainText(path.join(root, "atlas demo"));
    await expect(dialog.getByLabel("Folder name", { exact: true })).toBeHidden();
    await expect(dialog.getByLabel("Workspace name")).toBeHidden();
    await expect(dialog.getByRole("button", { name: "Create workspace", exact: true })).toBeFocused();
    await captureScreenshot(page, info, "create-workspace");
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(page.locator("#browser-status")).toHaveText('"atlas demo" was added. It is stopped; press Start to open it.');
    await expect(page.getByRole("button", { name: "Start atlas demo", exact: true })).toBeFocused();

    // A refused name brings its field back.
    await page.getByLabel("New folder name").fill("atlas demo");
    await page.getByRole("button", { name: "Create workspace", exact: true }).click();
    await dialog.getByRole("button", { name: "Create workspace", exact: true }).click();
    await expect(dialog.getByRole("alert")).toBeVisible();
    const name = dialog.getByLabel("Folder name", { exact: true });
    await expect(name).toBeFocused();
    await name.fill("second demo");
    await dialog.getByRole("button", { name: "Create and start", exact: true }).click();
    await expect(page).toHaveURL(/\/s\/second-demo\//);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a refused sign-in keeps the user name and puts the caret in the password", async ({ hub, browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${hub.origin}/login`);
  for (const name of [hub.user.name, "nobody-here"]) {
    await page.getByLabel("User").fill(name);
    await page.getByLabel("Password").fill("wrong");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toHaveText("Wrong user name or password.");
    await expect(page.getByLabel("User")).toHaveValue(name);
    await expect(page.getByLabel("Password")).toBeFocused();
    await expect(page.getByLabel("Password")).toHaveValue("");
    await expect(page.getByLabel("Password")).toHaveAccessibleDescription("Wrong user name or password.");
  }
  await context.close();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`${colorScheme}: Settings names its fields, keeps navigation still, and reads at 4.5:1`, async ({ hub, hubContext }, info) => {
    const page = await hubContext.newPage();
    await page.emulateMedia({ colorScheme });
    const links = () => page.locator(".hub-nav a").evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().x)));
    await page.goto(`${hub.origin}/`);
    const before = await links();
    // The answers stand in for a store that is down, then back.
    let available = false;
    await page.route(url => url.pathname === "/api/hub/settings/workspace-defaults", route => route.fulfill(available
      ? { json: { configured: null, effective: "/srv", configuredAvailable: true } }
      : { status: 503, json: { error: "unavailable" } }));
    await page.goto(`${hub.origin}/settings`);
    await expect(page.getByRole("button", { name: "Manage notifications", exact: true })).toBeVisible();
    expect(await links()).toEqual(before);

    await page.getByText("Import SSH private key", { exact: true }).click();
    await page.getByText("Paste a private key instead").click();
    await expect(page.getByRole("textbox", { name: "SSH private key" })).toBeVisible();
    await page.getByText("Import OpenPGP private key", { exact: true }).click();
    await expect(page.getByRole("textbox", { name: "OpenPGP private key" })).toBeVisible();

    const parent = page.getByLabel("Default workspace parent");
    const defaults = page.locator("#workspace-defaults-status");
    await expect(defaults).toHaveText("The Hub could not load this setting, so it cannot be changed right now.");
    await expect(parent).toBeDisabled();
    await expect(page.getByRole("button", { name: "Save default parent" })).toBeDisabled();
    // A retry that did not help says so, and what still works.
    const retry = page.getByRole("button", { name: "Retry", exact: true });
    await retry.focus();
    await page.keyboard.press("Enter");
    await expect(defaults).toContainText("the Hub still could not answer");
    await expect(defaults).toContainText("You can still add workspaces");
    await expect(retry).toBeFocused();
    available = true;
    await page.keyboard.press("Enter");
    await expect(parent).toBeEnabled();
    await expect(parent).toBeFocused();
    // An example does not look like a value.
    await expect(parent).toHaveAttribute("placeholder", /^e\.g\. /);
    await expect(parent).toHaveCSS("font-weight", "400");
    // A disclosure opens anywhere along its row.
    const assignments = page.locator("#workspace-assignments");
    const summary = assignments.locator("summary");
    const row = (await summary.boundingBox())!;
    expect(row.height).toBeGreaterThanOrEqual(24);
    await summary.click({ position: { x: row.width - 5, y: 3 } });
    await expect(assignments).toHaveAttribute("open", "");

    expect(await contrast(page.getByRole("button", { name: "Save default parent" }))).toBeGreaterThanOrEqual(4.5);
    await captureScreenshot(page, info, `settings-${colorScheme}`);

    await page.goto(`${hub.origin}/clone`);
    for (const heading of ["Open an existing folder", "Create a workspace", "Clone a repository"]) {
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    }
    for (const label of ["Folder path", "New folder name", "Git URL", "Folder name (optional", "Workspace name (optional"]) {
      await expect(page.getByLabel(label).first()).toBeVisible();
    }
    for (const chip of await page.locator("#browser .chip").all()) {
      expect(await contrast(chip)).toBeGreaterThanOrEqual(4.5);
      expect(await chip.evaluate(node => Number.parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(11);
    }
    await captureScreenshot(page, info, `add-workspace-${colorScheme}`);
  });
}
