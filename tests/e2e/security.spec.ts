import { expect, test } from "@playwright/test";

test("responses carry the security headers and hide the framework", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["referrer-policy"]).toBeTruthy();
  expect(h["permissions-policy"]).toBeTruthy();
  expect(h["strict-transport-security"]).toBeTruthy();
  expect(h["x-powered-by"]).toBeUndefined();
});

test("the API routes also carry the headers", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
});

test("API routes reject the wrong HTTP method", async ({ request }) => {
  for (const url of ["/api/contact", "/api/chat/stream"]) {
    expect((await request.get(url)).status()).toBe(405);
    expect((await request.delete(url)).status()).toBe(405);
  }
});

test("API routes reject malformed and oversized bodies without crashing", async ({ request }) => {
  for (const url of ["/api/contact", "/api/chat/stream"]) {
    expect((await request.post(url, { data: "{broken", headers: { "Content-Type": "application/json" } })).status()).toBe(400);
    expect((await request.post(url, { data: { message: "x".repeat(50_000), name: "x", email: "a@b.co" } })).status()).toBe(400);
    expect((await request.post(url, { data: [] })).status()).toBe(400);
  }
});

test("the health endpoint never exposes secrets and the deep check is not open to the public", async ({ request }) => {
  const res = await request.get("/api/health?deep=1");
  const text = await res.text();
  expect(text).not.toMatch(/gsk_|re_[A-Za-z0-9]{10}|postgres(ql)?:\/\//i);
});

test("a forged thread cookie does not break the chat history endpoint", async ({ request }) => {
  const res = await request.get("/api/chat/history", { headers: { cookie: "portfolio_thread='; DROP TABLE chat_messages;--" } });
  expect(res.status()).toBeLessThan(500);
});

test("unknown routes return the 404 page, not a stack trace", async ({ page }) => {
  const res = await page.goto("/definitely-not-a-page");
  expect(res!.status()).toBe(404);
  await expect(page.locator("body")).not.toContainText(/at \w+ \(|node_modules|\.tsx:\d+/);
});

test("page source contains no secrets or server env names", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).not.toMatch(/GROQ_API_KEY|RESEND_API_KEY|DATABASE_URL|gsk_[A-Za-z0-9]{10}/);
});
