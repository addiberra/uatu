import type { APIRequestContext, Page } from "@playwright/test";

import { openChatPanel } from "./chat-helpers";
import { expect, test } from "./fixtures";
import { captureScreenshot } from "./evidence";

const prompt = { id: "message:u", type: "user_message", createdAt: 1, text: "Publish it" };
const permission = { id: "permission:p1", type: "permission", requestId: "p1", createdAt: 2, status: "pending", action: "bash", resources: ["git push origin docs/release-train --force-with-lease=docs/release-train:0123456789abcdef"] };
const question = { id: "question:q1", type: "question", requestId: "q1", createdAt: 3, status: "pending", questions: [
  { header: "Cadence", prompt: "How often should releases go out?", multiple: false, allowFreeForm: true, options: [{ label: "Weekly", description: "Every Monday" }, { label: "Monthly", description: "" }] },
] };

async function boot(page: Page, request: APIRequestContext, items: unknown[]): Promise<void> {
  await request.post("/__e2e/reset");
  const seeded = await request.post("/__e2e/chat", { data: { action: "seed", title: "Cards", items } });
  expect(seeded.ok()).toBe(true);
  const token = await request.get("/__e2e/terminal-token").then(response => response.json()) as { token: string };
  await page.goto(`/?t=${encodeURIComponent(token.token)}`);
  if (await page.locator("html").getAttribute("data-ui-mode") === "touch") await page.locator("#touch-tab-chat").tap();
  else await openChatPanel(page);
  await expect(page.locator("#chat-items .chat-request").first()).toBeVisible();
}

test("answering moves focus to the next request, then back to the message field", async ({ page, request }, testInfo) => {
  await boot(page, request, [prompt, permission, question]);
  await captureScreenshot(page, testInfo, "chat-request-cards");
  const allow = page.getByRole("button", { name: "Allow once" });
  const command = page.locator(".chat-request-resources code");
  const gap = await command.evaluate((element, button) => (button as HTMLElement).getBoundingClientRect().top - element.getBoundingClientRect().bottom, await allow.elementHandle());
  expect(gap).toBeGreaterThanOrEqual(8);
  expect(await command.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  await allow.focus();
  await page.keyboard.press("Enter");
  const card = page.locator('[data-chat-item-id="question:q1"]');
  await expect(card.locator(":scope > summary")).toBeFocused();

  // An unanswered submit says so at the options and puts focus there.
  await card.getByRole("button", { name: "Answer" }).click();
  await expect(card.locator("[data-question-missing]")).toHaveText("This question needs an answer.");
  const first = card.locator("input").first();
  await expect(first).toBeFocused();
  await captureScreenshot(page, testInfo, "chat-question-missing");
  await page.keyboard.press("Space");
  await expect(card.locator("[data-question-missing]")).toHaveCount(0);
  await card.getByRole("button", { name: "Answer" }).focus();
  await page.keyboard.press("Enter");
  await expect(card.locator(":scope > summary")).toContainText("Answered: Weekly");
  await expect(page.locator("#chat-input")).toBeFocused();
});

test("a refused answer gives the button its focus back", async ({ page, request }) => {
  await boot(page, request, [prompt, permission]);
  await page.route("**/permissions/**", route => route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "refused" }) }));
  const allow = page.getByRole("button", { name: "Allow once" });
  await allow.focus();
  const answered = page.waitForResponse("**/permissions/**");
  await page.keyboard.press("Enter");
  await answered;
  await expect(allow).toBeEnabled();
  await expect(allow).toBeFocused();
});

test("the transcript has a short name and the code's Copy button covers no code", async ({ page, request }) => {
  await boot(page, request, [prompt, { id: "part:a", type: "assistant_message", createdAt: 2, completedAt: 3, markdown: `\`\`\`ts\nconst line = "${"a long first line ".repeat(8)}";\n\`\`\`` }, permission]);
  await expect(page.locator("#chat-timeline")).toHaveAccessibleName("Conversation messages");
  for (const width of [1440, 1100]) {
    await page.setViewportSize({ width, height: 900 });
    const clear = await page.locator(".chat-assistant-content pre").evaluate(pre => {
      const button = pre.querySelector(".chat-code-copy")!.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(pre.querySelector("code")!);
      return range.getClientRects()[0]!.top - button.bottom;
    });
    expect(clear).toBeGreaterThanOrEqual(0);
  }
});

test("a new conversation's opening line follows a change of model", async ({ page, request }) => {
  await boot(page, request, [prompt, permission]);
  await page.locator("#chat-new-conversation").click();
  const line = page.locator("#chat-state");
  await expect(line).toContainText("Started new conversation");
  await page.locator("#chat-configuration-trigger").click();
  const model = page.locator('.chat-configuration-model[aria-pressed="false"]').last();
  const name = await model.locator(".chat-configuration-model-name").textContent();
  await model.click();
  await expect(line).toContainText(`Model: ${name}`);
});

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("a request's card, its rows and the code's Copy button are finger sized", async ({ page, request }) => {
    await boot(page, request, [prompt,
      { id: "tool:t", type: "tool", name: "bash", status: "completed", createdAt: 2, input: JSON.stringify({ command: "bun test" }), output: "ok" },
      { id: "part:a", type: "assistant_message", createdAt: 2, completedAt: 3, markdown: "```ts\nconst a = 1;\n```" }, permission]);
    for (const selector of [".chat-activity > summary", ".chat-code-copy"]) {
      const height = await page.locator(selector).first().evaluate(element => element.getBoundingClientRect().height);
      expect(height).toBeGreaterThanOrEqual(selector === ".chat-code-copy" ? 40 : 44);
    }
    await page.getByRole("button", { name: "Allow once" }).tap();
    await expect(page.locator("#chat-timeline")).toBeFocused();
  });
});
