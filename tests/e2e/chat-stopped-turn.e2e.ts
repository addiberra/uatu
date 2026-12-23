import type { APIRequestContext, Page } from "@playwright/test";

import { openChatPanel } from "./chat-helpers";
import { expect, test } from "./fixtures";
import { captureScreenshot } from "./evidence";

async function control(request: APIRequestContext, body: Record<string, unknown>): Promise<any> {
  const response = await request.post("/__e2e/chat", { data: body });
  expect(response.ok()).toBe(true);
  return response.json();
}

async function running(page: Page, request: APIRequestContext, capabilities?: string[]): Promise<string> {
  await request.post("/__e2e/reset");
  if (capabilities) await control(request, { action: "declareOnly", capabilities });
  const id = (await control(request, { action: "seed", title: "Stop", items: [
    { id: "message:u", type: "user_message", createdAt: 1, text: "Run the suite" },
    { id: "tool:t", type: "tool", name: "bash", status: "running", createdAt: 2, input: JSON.stringify({ command: "bun test" }) },
    { id: "part:a", type: "assistant_message", createdAt: 3, markdown: "I have started" },
  ] })).conversation.id as string;
  await control(request, { action: "status", conversationId: id, status: "running" });
  const token = await request.get("/__e2e/terminal-token").then(response => response.json()) as { token: string };
  await page.goto(`/?t=${encodeURIComponent(token.token)}`);
  if (await page.locator("html").getAttribute("data-ui-mode") === "touch") await page.locator("#touch-tab-chat").tap();
  else await openChatPanel(page);
  await expect(page.locator("#chat-stop")).toBeEnabled();
  return id;
}

test("a stopped reply keeps its marker, its tool reads stopped, and the composer does not show success", async ({ page, request }, testInfo) => {
  const id = await running(page, request);
  const stop = page.locator("#chat-stop");
  await stop.focus();
  await page.keyboard.press("Enter");
  // The disabled Stop would drop focus: the message field takes it.
  await expect(page.locator("#chat-input")).toBeFocused();
  const marker = page.locator("#chat-items .chat-turn-status");
  await expect(marker).toHaveText("Stopped");
  await expect(page.locator("#chat-composer-status")).toHaveAttribute("data-state", "stopped");
  const tool = page.locator('[data-chat-item-id="tool:t"]');
  await expect(tool.locator(".chat-activity-status")).toHaveText("stopped");
  await captureScreenshot(page, testInfo, "chat-stopped-reply");

  // The next turn leaves the marker where the stopped reply ended.
  await page.keyboard.type("Carry on");
  await page.keyboard.press("Enter");
  await expect(page.locator("#chat-items")).toContainText("Carry on");
  await expect(marker).toHaveCount(1);
  const order = await page.locator("#chat-items").evaluate(element => element.textContent ?? "");
  expect(order.indexOf("Stopped")).toBeGreaterThan(order.indexOf("I have started"));
  expect(order.indexOf("Stopped")).toBeLessThan(order.indexOf("Carry on"));

  await control(request, { action: "status", conversationId: id, status: "completed" });
  await page.reload();
  await openChatPanel(page);
  await expect(marker).toHaveText("Stopped");
});

test("the button and the hint name what the message will do", async ({ page, request }) => {
  const id = await running(page, request, ["models"]);
  const send = page.locator("#chat-send"), hint = page.locator("#chat-keyboard-hint");
  await expect(send).toHaveText("Queue");
  await expect(hint).toHaveText("Enter: queue · Shift+Enter: new line");
  const before = await send.boundingBox();
  await control(request, { action: "status", conversationId: id, status: "completed" });
  await expect(send).toHaveText("Send");
  await expect(hint).toHaveText("Enter: send · Shift+Enter: new line");
  expect(await send.boundingBox()).toEqual(before);

  await running(page, request, ["models", "steering"]);
  await expect(send).toHaveText("Steer");
  await expect(send).toHaveAccessibleName(/steer/);
  await expect(hint).toHaveText("Enter: steer · Alt+Enter: queue");
});

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("stopping leaves focus on the transcript, not on the page or in the keyboard's field", async ({ page, request }) => {
    await running(page, request);
    await page.locator("#chat-stop").tap();
    await expect(page.locator("#chat-items .chat-turn-status")).toHaveText("Stopped");
    await expect(page.locator("#chat-timeline")).toBeFocused();
  });
});
