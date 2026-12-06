import { expect, test } from "@playwright/test";

test.describe("page basics", () => {
  test("loads with the right title, one h1 and no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto("/");
    await expect(page).toHaveTitle(/Bahawal Khan/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bahawal Khan");
    await expect(page.getByText("Full Stack AI/ML Engineer").first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("shows every section in order", async ({ page }) => {
    await page.goto("/");
    for (const id of ["about", "projects", "skills", "system-design", "resume", "contact"]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    const order = await page.evaluate(() =>
      ["about", "projects", "skills", "system-design", "resume", "contact"].map(
        (id) => document.getElementById(id)!.getBoundingClientRect().top + window.scrollY
      )
    );
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  test("all images load and have alt text", async ({ page }) => {
    await page.goto("/");
    const total = await page.locator("img").count();
    for (let y = 0; y < 9000; y += 600) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(80);
    }
    await page.waitForLoadState("networkidle");
    const broken = await page.$$eval("img", (imgs) =>
      imgs.filter((i) => !(i as HTMLImageElement).complete || (i as HTMLImageElement).naturalWidth === 0).map((i) => i.getAttribute("src"))
    );
    expect(broken).toEqual([]);
    const noAlt = await page.$$eval("img", (imgs) => imgs.filter((i) => !i.hasAttribute("alt")).length);
    expect(noAlt).toBe(0);
    expect(total).toBeGreaterThanOrEqual(7);
  });

  test("the resume file downloads as a PDF", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.getByRole("link", { name: /Download Resume/ }).first().getAttribute("href");
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
    expect((await res.body()).subarray(0, 4).toString()).toBe("%PDF");
  });
});

test.describe("navigation", () => {
  test("nav links scroll to their sections", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const [label, id] of [["Projects", "projects"], ["Skills", "skills"], ["System Design", "system-design"], ["Contact", "contact"]]) {
      await nav.getByRole("link", { name: label, exact: true }).click();
      await expect.poll(() => page.evaluate((i) => Math.abs(document.getElementById(i)!.getBoundingClientRect().top), id)).toBeLessThan(160);
    }
  });

  test("Hire me scrolls to the contact form and focuses the name field", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Hire me" }).first().click();
    await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById("contact")!.getBoundingClientRect().top))).toBeLessThan(160);
    await expect(page.locator("#cf-name")).toBeFocused();
    expect(page.url()).toContain("#contact");
  });

  test("Back to top returns to the top", async ({ page }) => {
    await page.goto("/#contact");
    await page.getByRole("link", { name: /back to top/i }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });
});

test.describe("theme", () => {
  test("toggles between light and dark and remembers the choice", async ({ page }) => {
    await page.goto("/");
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
    const before = await theme();
    await page.getByRole("button", { name: "Toggle light and dark theme" }).click();
    const after = await theme();
    expect(after).not.toBe(before);
    await page.reload();
    expect(await theme()).toBe(after);
  });

  test("text keeps readable contrast in both themes", async ({ page }) => {
    await page.goto("/");
    for (const t of ["light", "dark"]) {
      await page.evaluate((v) => {
        document.documentElement.dataset.theme = v;
      }, t);
      await page.waitForTimeout(700); // colours transition between themes
      const ratio = await page.evaluate(() => {
        const lum = (c: string) => {
          const [r, g, b] = c.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number).map((v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const fg = lum(getComputedStyle(document.querySelector("h1")!).color);
        const bg = lum(getComputedStyle(document.body).backgroundColor);
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      });
      expect(ratio, `${t} theme heading contrast`).toBeGreaterThan(4.5);
    }
  });
});

test.describe("content", () => {
  test("projects: five cards with the confirmed statuses and the GitHub card", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#projects");
    for (const name of ["Nexor AI", "PlantCare AI", "Automated RAG Evaluation", "ChurnAI", "BankPulse"]) {
      await expect(section.getByRole("heading", { name, exact: true })).toBeVisible();
    }
    const card = (name: string) => section.locator("article", { has: page.getByRole("heading", { name, exact: true }) });
    await expect(card("Nexor AI")).toContainText("Built");
    await expect(card("ChurnAI")).toContainText("Built");
    await expect(card("BankPulse")).toContainText("Live");
    await expect(card("Automated RAG Evaluation")).toContainText("Live");
    await expect(section.getByRole("link", { name: /github\.com\/bahawal-khan/ })).toBeVisible();
  });

  test("BankPulse has no live demo link, RAG evaluator has a code link", async ({ page }) => {
    await page.goto("/");
    const card = (name: string) => page.locator("#projects article", { has: page.getByRole("heading", { name, exact: true }) });
    await expect(card("BankPulse").getByRole("link", { name: /Live demo/ })).toHaveCount(0);
    await expect(card("Automated RAG Evaluation").getByRole("link", { name: /Code/ })).toHaveAttribute(
      "href",
      "https://github.com/bahawal-khan/document-rag-evaluator"
    );
  });

  test("external links open safely in a new tab", async ({ page }) => {
    await page.goto("/");
    const bad = await page.$$eval('a[target="_blank"]', (links) =>
      links.filter((a) => !/noopener/.test(a.getAttribute("rel") ?? "")).map((a) => a.getAttribute("href"))
    );
    expect(bad).toEqual([]);
  });

  test("about section shows education, internship and final year project", async ({ page }) => {
    await page.goto("/");
    const about = page.locator("#about");
    await expect(about).toContainText("BSCS, 7th semester");
    await expect(about).toContainText("Dartsyn");
    await expect(about).toContainText("Electricity Theft Detection and Investigation System");
  });

  test("skills: nine groups including the full resume lists", async ({ page }) => {
    await page.goto("/");
    const skills = page.locator("#skills");
    await expect(skills.locator("h3")).toHaveCount(9);
    for (const s of ["XGBoost", "LSTM", "Pytest", "Kafka", "pgvector", "DeepEval"]) {
      await expect(skills.getByText(s, { exact: true })).toBeVisible();
    }
    await expect(skills).not.toContainText(/hostinger|azure/i);
  });

  test("system design: every card is a numbered list of steps", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator("#system-design article");
    await expect(cards).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const items = cards.nth(i).locator("ol > li");
      expect(await items.count()).toBeGreaterThanOrEqual(3);
      await expect(items.first()).toContainText("1");
    }
  });
});

test.describe("responsive layout", () => {
  for (const [name, width, height] of [["mobile", 390, 844], ["small mobile", 320, 640], ["tablet", 768, 1024], ["laptop", 1366, 768], ["wide", 1920, 1080]] as const) {
    test(`no horizontal scrolling at ${name} (${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      // Scroll through the page once so lazy and animated content is laid out.
      await page.evaluate(async () => {
        const step = window.innerHeight;
        for (let y = 0; y < document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 30));
        }
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("mobile menu opens, lists the sections and closes after navigating", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
    await page.getByRole("button", { name: "Toggle navigation menu" }).click();
    const mobile = page.getByRole("navigation", { name: "Mobile" });
    await expect(mobile).toBeVisible();
    await mobile.getByRole("link", { name: "Skills" }).click();
    await expect(mobile).toBeHidden();
  });

  test("project cards have equal heights per row on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto("/");
    await page.locator("#projects").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const rows = await page.$$eval("#projects article, #projects a.surface-card", (els) =>
      els.map((e) => ({ top: Math.round(e.getBoundingClientRect().top + scrollY), h: Math.round(e.getBoundingClientRect().height) }))
    );
    const byTop = new Map<number, number[]>();
    for (const r of rows) {
      const key = [...byTop.keys()].find((k) => Math.abs(k - r.top) < 6) ?? r.top;
      byTop.set(key, [...(byTop.get(key) ?? []), r.h]);
    }
    for (const heights of byTop.values()) expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(2);
  });
});
