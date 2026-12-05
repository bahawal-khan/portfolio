import { expect, type Page, type Route } from "@playwright/test";

/** Builds a server-sent-events body in the same format as /api/chat/stream. */
export const sseBody = (events: { event: string; data: unknown }[]) =>
  events.map((e) => `event: ${e.event}\ndata: ${JSON.stringify(e.data)}\n\n`).join("");

export async function mockChat(page: Page, opts: { tokens?: string[]; error?: string; delayMs?: number }) {
  await page.route("**/api/chat/history", (r: Route) => r.fulfill({ json: { messages: [] } }));
  await page.route("**/api/chat/new", (r: Route) => r.fulfill({ json: { ok: true } }));
  await page.route("**/api/chat/stream", async (r: Route) => {
    if (opts.delayMs) await new Promise((res) => setTimeout(res, opts.delayMs));
    const events = opts.error
      ? [{ event: "error", data: { message: opts.error } }]
      : [...(opts.tokens ?? ["Hello"]).map((t) => ({ event: "token", data: { token: t } })), { event: "done", data: {} }];
    await r.fulfill({ status: 200, headers: { "Content-Type": "text/event-stream" }, body: sseBody(events) });
  });
}

export async function openChat(page: Page) {
  const dialog = page.getByRole("dialog");
  // On a slow machine the first click can land before React has hydrated, so
  // retry until the dialog is actually open.
  await expect(async () => {
    if (await dialog.isVisible()) return;
    await page.getByRole("button", { name: "Open Bahawal's AI portfolio assistant" }).click({ timeout: 3000 });
    await expect(dialog).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 45_000 });
}

export async function send(page: Page, text: string) {
  const box = page.getByPlaceholder(/Ask about his projects/);
  await box.fill(text);
  await page.getByRole("dialog").getByRole("button", { name: "Send message" }).click();
}
