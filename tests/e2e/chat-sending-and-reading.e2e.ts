import type { APIRequestContext, Page } from "@playwright/test";

import { chooseChatModel, openChatConfiguration, openChatPanel } from "./chat-helpers";
import { captureScreenshot } from "./evidence";
import { expect, test } from "./fixtures";

const at = (index: number) => Date.UTC(2026, 8, 20, 10, index);
const exchange = (index: number) => [
  { id: `message:u${index}`, type: "user_message", createdAt: at(index), text: `Question ${index}` },
  { id: `part:a${index}`, type: "assistant_message", createdAt: at(index), completedAt: at(index), markdown: `Answer ${index}. ${"More of the answer. ".repeat(30)}` },
];
const exchanges = (count: number) => Array.from({ length: count }, (_, index) => exchange(index)).flat();

const control = async (request: APIRequestContext, data: Record<string, unknown>) => {
  const response = await request.post("/__e2e/chat", { data });
  expect(response.ok(), await response.text()).toBe(true);
  return response.json();
};

async function boot(page: Page, request: APIRequestContext, items: unknown[]): Promise<string> {
  await request.post("/__e2e/reset");
  const seeded = await control(request, { action: "seed", title: "Reading", items }) as { conversation: { id: string } };
  const { token } = await request.get("/__e2e/terminal-token").then(response => response.json()) as { token: string };
  await page.goto(`/?t=${encodeURIComponent(token)}`);
  if (await page.locator("html").getAttribute("data-ui-mode") === "touch") await page.locator("#touch-tab-chat").tap();
  else await openChatPanel(page);
  await expect(page.locator("#chat-conversation-select")).toHaveValue(seeded.conversation.id);
  if (items.length) await expect(page.locator("#chat-items article").first()).toBeAttached();
  return seeded.conversation.id;
}

const distanceFromEnd = (page: Page) => page.locator("#chat-timeline").evaluate(element => element.scrollHeight - element.clientHeight - element.scrollTop);

test("a message sent while reading back is shown, and content that arrives on its own moves nobody", async ({ page, request }) => {
  const conversationId = await boot(page, request, exchanges(12));
  const timeline = page.locator("#chat-timeline");
  await timeline.hover();
  await page.mouse.wheel(0, -1500);
  await expect.poll(() => distanceFromEnd(page)).toBeGreaterThan(1000);

  const reading = await timeline.evaluate(element => element.scrollTop);
  await control(request, { action: "item", conversationId, item: { id: "part:late", type: "assistant_message", createdAt: at(30), markdown: "Arrived on its own. ".repeat(40) } });
  await expect(page.locator("#chat-latest")).toBeVisible();
  expect(Math.abs(await timeline.evaluate(element => element.scrollTop) - reading)).toBeLessThanOrEqual(2);

  await page.locator("#chat-input").fill("Where did this go?");
  await page.keyboard.press("Enter");
  await expect(page.locator("#chat-items .chat-user-message").last()).toBeInViewport();
  await expect(page.locator("#chat-items .chat-user-message").last()).toContainText("Where did this go?");
  await expect.poll(() => distanceFromEnd(page)).toBeLessThanOrEqual(48);
});

test("a message that waits in the dock leaves the reader where they are, and the button describes queueing", async ({ page, request }) => {
  const conversationId = await boot(page, request, exchanges(12));
  const send = page.locator("#chat-send");
  await page.locator("#chat-input").fill("Later, please");
  await expect(send).toHaveAccessibleDescription(/^Sends this message now\. In the message field, Enter sends\.$/);
  await control(request, { action: "status", conversationId, status: "running" });
  await expect(send).toHaveAccessibleName("Queue message");
  await expect(send).toHaveAccessibleDescription(/^Queues this message until the current turn ends\. In the message field, Enter queues\.$/);

  const timeline = page.locator("#chat-timeline");
  await timeline.hover();
  await page.mouse.wheel(0, -1500);
  await expect.poll(() => distanceFromEnd(page)).toBeGreaterThan(1000);
  await page.locator("#chat-input").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".chat-queued-message")).toContainText("Later, please");
  expect(await distanceFromEnd(page)).toBeGreaterThan(1000);
});

test("messages name their author, and a finished step names its command behind an arrow", async ({ page, request }) => {
  await boot(page, request, [...exchange(0), { id: "tool:t", type: "tool", name: "bash", status: "completed", createdAt: at(1), input: JSON.stringify({ command: "bun test src/chat" }), output: "ok" }]);
  await expect(page.getByRole("article", { name: /^You, \d\d:\d\d$/ })).toHaveText("Question 0");
  await expect(page.getByRole("article", { name: /^Fixture Agent, \d\d:\d\d$/ })).toContainText("Answer 0.");
  const summary = page.locator('[data-chat-item-id="tool:t"] > summary');
  await expect(summary).toContainText("bun test src/chat");
  const arrow = () => summary.evaluate(element => getComputedStyle(element, "::before").content);
  expect(await arrow()).toContain("▸");
  await summary.click();
  expect(await arrow()).toContain("▾");
});

test("a path in a reply's inline code opens that file in Preview", async ({ page, request }) => {
  await boot(page, request, [exchange(0)[0], { id: "part:a", type: "assistant_message", createdAt: at(1), completedAt: at(1), markdown: "Changed `guides/setup.md`, not `guides/missing.md` or `config.value`." }]);
  const reply = page.locator('[data-chat-item-id="part:a"]');
  await expect(reply.getByRole("button")).toHaveText(["guides/setup.md"]);
  await reply.getByRole("button", { name: "guides/setup.md" }).click();
  await expect(page.locator("#preview-path")).toHaveText("guides/setup.md");
  await expect(page.locator("html")).toHaveAttribute("data-chat-panel", "open");
});

test("a model and mode chosen before the first message survive a reload with the draft", async ({ page, request }) => {
  await boot(page, request, exchange(0));
  await page.locator("#chat-new-conversation").click();
  await expect(page.locator("#chat-state")).toContainText("Started new conversation");
  await chooseChatModel(page, "Claude Sonnet");
  await openChatConfiguration(page);
  await page.locator("#chat-configuration-mode").selectOption({ label: "Plan" });
  await page.locator("#chat-configuration-variant").selectOption({ label: "High" });
  await page.locator("#chat-configuration-done").click();
  await page.locator("#chat-input").fill("Not sent yet");
  const name = await page.locator("#chat-configuration-trigger").getAttribute("aria-label");
  expect(name).toMatch(/Claude Sonnet.*Plan.*High/);
  await page.reload();
  await openChatPanel(page);
  await expect(page.locator("#chat-input")).toHaveValue("Not sent yet");
  await expect(page.locator("#chat-configuration-trigger")).toHaveAttribute("aria-label", name!);
  const prompt = page.waitForRequest(candidate => candidate.url().endsWith("/prompts"));
  await page.locator("#chat-input").press("Enter");
  expect((await prompt).postDataJSON()).toMatchObject({ mode: "plan", variant: "high", model: { modelId: "claude-sonnet" } });
});

test("overflowing code says so, and its Copy button reads as in a document", async ({ page, request }, testInfo) => {
  await boot(page, request, [exchange(0)[0], { id: "part:a", type: "assistant_message", createdAt: at(1), completedAt: at(1), markdown: `\`\`\`ts\nconst line = "${"goes on and ".repeat(20)}";\n\`\`\`\n\n\`\`\`sh\nbun test\n\`\`\`` }]);
  const block = page.locator(".chat-assistant-content pre");
  await expect(block).toHaveCount(2);
  const code = block.first().locator("code");
  expect(await code.evaluate(element => element.scrollWidth > element.clientWidth && getComputedStyle(element).backgroundAttachment.includes("local"))).toBe(true);
  expect(await block.first().locator(".chat-code-copy").evaluate(element => getComputedStyle(element, "::before").content)).toBe('"Copy"');
  // One line of code does not cost four lines of block.
  expect(await block.last().evaluate(element => element.getBoundingClientRect().height)).toBeLessThanOrEqual(76);
  await captureScreenshot(page, testInfo, "chat-code-overflow");
});

test("the prompt rail keeps to a short transcript", async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 420 });
  await boot(page, request, exchanges(12));
  const rail = page.locator("#chat-prompt-rail");
  await expect(rail).toBeVisible();
  const outside = () => page.evaluate(() => {
    const area = document.querySelector(".chat-transcript-area")!.getBoundingClientRect();
    const rail = document.querySelector("#chat-prompt-rail")!.getBoundingClientRect();
    return [Math.max(0, Math.round(area.top - rail.top)), Math.max(0, Math.round(rail.bottom - area.bottom))];
  });
  await expect.poll(outside).toEqual([0, 0]);
  const input = (await page.locator("#chat-input").boundingBox())!;
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.id, [input.x + input.width - 4, input.y + 6]);
  expect(hit).toBe("chat-input");
});

for (const hybrid of [false, true]) test(`a narrow Chat keeps model, mode and effort readable (${hybrid ? "touch-first" : "mouse"} desktop)`, async ({ browser, baseURL, request }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 800, height: 700 }, hasTouch: hybrid });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("uatu:presentation:v1:%2F:uatu:ui-mode", "desktop"));
  await boot(page, request, exchange(0));
  await expect(page.locator("html")).toHaveAttribute("data-ui-mode", "desktop");
  expect(await page.evaluate(() => matchMedia("(pointer: fine) and (hover: hover)").matches)).toBe(!hybrid);
  await chooseChatModel(page, "Claude Sonnet");
  await openChatConfiguration(page);
  await page.locator("#chat-configuration-mode").selectOption({ label: "Build" });
  await page.locator("#chat-configuration-variant").selectOption({ label: "High" });
  await page.locator("#chat-configuration-done").click();
  for (const selector of ["#chat-configuration-summary", "#chat-configuration-mode-summary", "#chat-configuration-variant-value"]) {
    const part = page.locator(selector);
    await expect(part).toBeVisible();
    expect(await part.evaluate(element => element.scrollWidth <= element.clientWidth || getComputedStyle(element).display === "inline")).toBe(true);
  }
  const trigger = (await page.locator("#chat-configuration-trigger").boundingBox())!;
  const send = (await page.locator("#chat-send").boundingBox())!;
  expect(send.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
  await expect(page.locator("#chat-configuration-trigger")).toHaveAttribute("title", "Choose model, mode, and reasoning effort");
  await context.close();
});

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("a conversation without usage reports says nothing about context", async ({ page, request }) => {
    await boot(page, request, exchange(0));
    await expect(page.locator("#chat-inline-configuration")).toBeVisible();
    await expect(page.locator("#chat-inline-context")).toBeHidden();
    await expect(page.locator("#chat-composer")).not.toContainText("Context not reported");
  });
});
