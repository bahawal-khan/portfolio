import { expect, test } from "@playwright/test";
import { mockChat, openChat, send } from "./helpers";

test("opens and closes the assistant", async ({ page }) => {
  await mockChat(page, {});
  await page.goto("/");
  await openChat(page);
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close assistant" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("shows three typing dots while waiting, then the streamed reply", async ({ page }) => {
  await mockChat(page, { tokens: ["I build ", "AI products."], delayMs: 1200 });
  await page.goto("/");
  await openChat(page);
  await send(page, "hello");
  await expect(page.getByRole("status", { name: "Assistant is thinking" })).toBeVisible();
  await expect(page.locator(".typing-dot")).toHaveCount(3);
  await expect(page.getByRole("dialog")).toContainText("I build AI products.", { timeout: 10_000 });
  await expect(page.getByRole("status", { name: "Assistant is thinking" })).toHaveCount(0);
});

test("reveals a long reply progressively instead of all at once", async ({ page }) => {
  const text = "Bahawal builds full-stack AI products with RAG, agents and machine learning models. ".repeat(4);
  await mockChat(page, { tokens: [text] });
  await page.goto("/");
  await openChat(page);
  await send(page, "tell me about him");
  const bubbleText = () => page.locator(".chat-markdown").last().innerText();
  const seen = new Set<number>();
  const start = Date.now();
  while (Date.now() - start < 6000) {
    const len = (await bubbleText()).length;
    seen.add(len);
    if (len >= text.trim().length) break;
    await page.waitForTimeout(25);
  }
  expect([...seen].filter((n) => n > 0 && n < text.trim().length).length).toBeGreaterThanOrEqual(2);
  await expect.poll(async () => (await bubbleText()).trim(), { timeout: 15_000 }).toBe(text.trim());
});

test("shows the error message from the server", async ({ page }) => {
  await mockChat(page, { error: "You've reached the message limit for now." });
  await page.goto("/");
  await openChat(page);
  await send(page, "hi");
  await expect(page.getByRole("dialog")).toContainText("message limit");
});

test("recovers when the request fails outright", async ({ page }) => {
  await page.route("**/api/chat/history", (r) => r.fulfill({ json: { messages: [] } }));
  await page.route("**/api/chat/stream", (r) => r.abort());
  await page.goto("/");
  await openChat(page);
  await send(page, "hi");
  await expect(page.getByRole("dialog")).toContainText(/temporarily unavailable/i);
  // Not stuck in a busy state: typing again enables the send button.
  await page.getByPlaceholder(/Ask about his projects/).fill("second try");
  await expect(page.getByRole("dialog").getByRole("button", { name: "Send message" })).toBeEnabled();
});

test("renders markdown and ignores malicious HTML from the model", async ({ page }) => {
  let dialogs = 0;
  page.on("dialog", (d) => {
    dialogs++;
    void d.dismiss();
  });
  await mockChat(page, {
    tokens: ["**Bold** text and a [link](https://example.com).\n\n", '<img src=x onerror="alert(1)"><script>alert(2)</script> [bad](javascript:alert(3))'],
  });
  await page.goto("/");
  await openChat(page);
  await send(page, "test");
  await expect(page.locator(".chat-markdown strong").first()).toHaveText("Bold");
  await page.waitForTimeout(500);
  expect(dialogs).toBe(0);
  await expect(page.locator(".chat-markdown img, .chat-markdown script")).toHaveCount(0);
  const hrefs = await page.$$eval(".chat-markdown a", (a) => a.map((x) => x.getAttribute("href") ?? ""));
  expect(hrefs.every((h) => !h.toLowerCase().startsWith("javascript:"))).toBe(true);
});

test("sends the typed text to the API and clears the input", async ({ page }) => {
  await mockChat(page, { tokens: ["ok"] });
  let body: { message?: string } = {};
  page.on("request", (r) => {
    if (r.url().endsWith("/api/chat/stream")) body = r.postDataJSON();
  });
  await page.goto("/");
  await openChat(page);
  await send(page, "What projects have you built?");
  await expect.poll(() => body.message).toBe("What projects have you built?");
  await expect(page.getByPlaceholder(/Ask about his projects/)).toHaveValue("");
});

test("chat works on a phone-sized screen without overflowing", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await mockChat(page, { tokens: ["short reply"] });
  await page.goto("/");
  await openChat(page);
  const box = await page.getByRole("dialog").boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360 + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(640 + 1);
});
