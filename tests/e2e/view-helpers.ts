import { expect, type Page } from "@playwright/test";

import type { ViewLayout } from "../../src/shared/types";

/** Show Rendered alone, or both views arranged as asked. */
export async function chooseLayout(page: Page, layout: ViewLayout): Promise<void> {
  if (layout === "single") {
    await page.locator("#view-rendered").click();
    return;
  }
  await page.locator("#view-both").click();
  await expect(page.locator("#view-both")).toHaveAttribute("aria-checked", "true");
  const arrangement = page.locator(`.uatu-layout-toolbar [data-layout-value='${layout}']`);
  // Where the preview has no room for two columns there is nothing to arrange.
  if (await arrangement.isVisible()) await arrangement.click();
}
