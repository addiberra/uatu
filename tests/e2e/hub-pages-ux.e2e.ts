// The Hub's own pages: the dashboard's row actions and dialogs, the login
// form after a refusal, and what Settings and Add workspace name and offer.
import type { Locator, Page } from "@playwright/test";

import { test, expect } from "./hub-fixtures";
import { captureScreenshot } from "./evidence";

test.use({ hubWorkspaces: ["alpha", "beta"] });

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

const row = (page: Page, name: string) => page.locator(".row", { has: page.locator(".row-title", { hasText: name }) });

for (const size of [{ name: "desktop", width: 1440, height: 900 }, { name: "phone", width: 390, height: 844 }]) {
  test(`${size.name}: the dashboard leads with Open, and asks in its own dialogs`, async ({ hub, hubContext }, info) => {
    const page = await hubContext.newPage();
    await page.setViewportSize(size);
    page.on("dialog", dialog => { throw new Error(`native dialog: ${dialog.message()}`); });
    await page.goto(`${hub.origin}/`);
    const alpha = row(page, "alpha");
    const open = alpha.getByRole("button", { name: "Open alpha", exact: true });
    await expect(open).toHaveClass(/primary/);
    // A row's text keeps a readable width beside or above its actions.
    expect((await alpha.locator(".row-main").boundingBox())!.width).toBeGreaterThan(size.width < 600 ? 280 : 250);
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

    await alpha.getByRole("button", { name: "Stop alpha", exact: true }).click();
    await stop.getByRole("button", { name: "Stop workspace", exact: true }).click();
    const start = alpha.getByRole("button", { name: "Start alpha", exact: true });
    await expect(start).toHaveClass(/primary/);
    await start.click();
    const unassigned = page.getByRole("dialog", { name: 'Start "alpha" without credentials?' });
    await expect(unassigned).toContainText("Git authentication and commit signing may not work.");
    await unassigned.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(start).toBeEnabled();

    await alpha.getByRole("button", { name: "Rename workspace alpha", exact: true }).click();
    const rename = page.getByRole("dialog", { name: 'Rename workspace "alpha"' });
    const field = rename.getByLabel("Workspace name");
    await expect(field).toBeFocused();
    await field.fill("alpha docs");
    await page.keyboard.press("Enter");
    await expect(row(page, "alpha docs")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("a refused sign-in keeps the user name and puts the caret in the password", async ({ hub, browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${hub.origin}/login`);
  for (const name of [hub.user.name, "nobody-here"]) {
    await page.getByLabel("User").fill(name);
    await page.getByLabel("Password").fill("wrong");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toHaveText("invalid credentials");
    await expect(page.getByLabel("User")).toHaveValue(name);
    await expect(page.getByLabel("Password")).toBeFocused();
    await expect(page.getByLabel("Password")).toHaveValue("");
    await expect(page.getByLabel("Password")).toHaveAccessibleDescription("invalid credentials");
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
    // This test Hub stores no preferences; the answers stand in for a store
    // that is down, then back.
    let available = false;
    await page.route(url => url.pathname === "/api/hub/settings/workspace-defaults", route => route.fulfill(available
      ? { json: { configured: null, effective: "/srv", configuredAvailable: true } }
      : { status: 503, json: { error: "unavailable" } }));
    await page.goto(`${hub.origin}/settings`);
    await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
    expect(await links()).toEqual(before);

    await page.getByText("Import SSH private key", { exact: true }).click();
    await page.getByText("Paste a private key instead").click();
    await expect(page.getByRole("textbox", { name: "SSH private key" })).toBeVisible();
    await page.getByText("Import OpenPGP private key", { exact: true }).click();
    await expect(page.getByRole("textbox", { name: "OpenPGP private key" })).toBeVisible();

    const preferences = page.locator("#personal-chat-preferences-form");
    await expect(preferences.locator("#personal-chat-preferences-status")).toHaveText("Saved");
    await expect(preferences.getByRole("button", { name: "Save", exact: true })).toBeDisabled();
    await preferences.getByRole("switch").click();
    await expect(preferences.getByRole("button", { name: "Save", exact: true })).toBeEnabled();

    const parent = page.getByLabel("Default workspace parent");
    await expect(page.getByText("Workspace defaults are unavailable, so they cannot be changed right now.")).toBeVisible();
    await expect(parent).toBeDisabled();
    await expect(page.getByRole("button", { name: "Save default parent" })).toBeDisabled();
    available = true;
    await page.getByRole("button", { name: "Retry", exact: true }).click();
    await expect(parent).toBeEnabled();

    expect(await contrast(page.getByRole("button", { name: "Save default parent" }))).toBeGreaterThanOrEqual(4.5);
    await captureScreenshot(page, info, `settings-${colorScheme}`);

    await page.goto(`${hub.origin}/clone`);
    for (const heading of ["Open an existing folder", "Create", "Clone a repository"]) {
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    }
    for (const label of ["New folder name", "Git URL", "Folder name (optional", "Workspace name (optional"]) {
      await expect(page.getByLabel(label).first()).toBeVisible();
    }
    for (const chip of await page.locator("#browser .chip").all()) {
      expect(await contrast(chip)).toBeGreaterThanOrEqual(4.5);
      expect(await chip.evaluate(node => Number.parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(11);
    }
    await captureScreenshot(page, info, `add-workspace-${colorScheme}`);
  });
}
