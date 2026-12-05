import { expect, test } from "@playwright/test";

const fill = async (page: import("@playwright/test").Page, over: Partial<Record<"name" | "email" | "message", string>> = {}) => {
  await page.locator("#cf-name").fill(over.name ?? "Ali Khan");
  await page.locator("#cf-email").fill(over.email ?? "ali@example.com");
  await page.locator("#cf-message").fill(over.message ?? "Hello, I would like to discuss a role with you.");
};

test.beforeEach(async ({ page }) => {
  await page.goto("/#contact");
  // Wait for hydration so typed values are not wiped by React taking over.
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
});

test("shows validation errors and sends nothing when the form is empty", async ({ page }) => {
  let called = false;
  await page.route("**/api/contact", (r) => {
    called = true;
    return r.fulfill({ json: { ok: true } });
  });
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.locator("#cf-email")).toHaveAttribute("aria-invalid", "true");
  expect(called).toBe(false);
});

test("rejects an invalid email and a too-short message", async ({ page }) => {
  await fill(page, { email: "not-an-email", message: "hi" });
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("#cf-email-err")).toBeVisible();
  await expect(page.locator("#cf-message-err")).toBeVisible();
});

test("sends the message and shows the success state", async ({ page }) => {
  let payload: Record<string, string> = {};
  await page.route("**/api/contact", (r) => {
    payload = r.request().postDataJSON();
    return r.fulfill({ json: { ok: true } });
  });
  await fill(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible();
  expect(payload).toMatchObject({ name: "Ali Khan", email: "ali@example.com", website: "" });
  await page.getByRole("button", { name: "Send another message" }).click();
  await expect(page.locator("#cf-name")).toHaveValue("");
});

test("the hidden honeypot field is not reachable by a real visitor", async ({ page }) => {
  const box = await page.locator("#cf-website").boundingBox();
  expect(box === null || box.x < -1000 || box.width < 2).toBe(true);
  await expect(page.locator("#cf-website")).toHaveAttribute("tabindex", "-1");
});

test("shows the server error and keeps what the visitor typed", async ({ page }) => {
  await page.route("**/api/contact", (r) =>
    r.fulfill({ status: 502, json: { ok: false, error: "I couldn't deliver that just now — please email me directly instead." } })
  );
  await fill(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/couldn't deliver that just now/)).toBeVisible();
  await expect(page.locator("#cf-message")).toHaveValue(/discuss a role/);
});

test("shows an error when the network fails", async ({ page }) => {
  await page.route("**/api/contact", (r) => r.abort());
  await fill(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator('[aria-live="polite"]')).not.toBeEmpty();
});

test("prevents double submission while sending", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/contact", async (r) => {
    calls++;
    await new Promise((res) => setTimeout(res, 600));
    await r.fulfill({ json: { ok: true } });
  });
  await fill(page);
  const btn = page.getByRole("button", { name: /Send message|Sending/ });
  // Two rapid clicks in one action; the button disappears once the message is
  // sent, so a separate second click would wait for a button that is gone.
  await btn.click({ clickCount: 2, delay: 20 });
  await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible();
  expect(calls).toBe(1);
});

test("form fields are keyboard accessible and labelled", async ({ page }) => {
  await expect(page.getByLabel("Name", { exact: false }).first()).toBeVisible();
  await page.locator("#cf-name").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#cf-email")).toBeFocused();
});
