import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

describe("HTTP security headers", () => {
  it("hides the X-Powered-By header", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("sets baseline security headers on every route", async () => {
    expect(typeof nextConfig.headers).toBe("function");
    const rules = await nextConfig.headers!();
    const all = rules.find((r) => r.source === "/(.*)" || r.source === "/:path*");
    expect(all).toBeDefined();
    const h = Object.fromEntries(all!.headers.map((x) => [x.key.toLowerCase(), x.value]));
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toMatch(/DENY|SAMEORIGIN/);
    expect(h["referrer-policy"]).toBeTruthy();
    expect(h["permissions-policy"]).toBeTruthy();
    expect(h["strict-transport-security"]).toMatch(/max-age=\d{7,}/);
  });
});

describe("secret hygiene in the repository", () => {
  it(".gitignore excludes env files but keeps .env.example", () => {
    const ignore = fs.readFileSync(".gitignore", "utf8");
    expect(ignore).toMatch(/^\.env\*/m);
    expect(ignore).toMatch(/^!\.env\.example/m);
  });

  it(".env.example contains only placeholders", () => {
    const text = fs.readFileSync(".env.example", "utf8");
    expect(text).not.toMatch(/gsk_[A-Za-z0-9]{20,}/);
    expect(text).not.toMatch(/re_[A-Za-z0-9]{20,}/);
    expect(text).not.toMatch(/postgres(ql)?:\/\/[^:\s]+:[^@\s]{6,}@(?!HOST)/i);
  });

  it("client components never read server-only environment variables", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, f.name);
        if (f.isDirectory()) {
          if (full.includes(path.join("src", "app", "api"))) continue;
          walk(full);
        } else if (/\.(tsx?|jsx?)$/.test(f.name)) {
          const src = fs.readFileSync(full, "utf8");
          if (!/^["']use client["']/m.test(src)) continue;
          for (const m of src.matchAll(/process\.env\.(\w+)/g)) {
            if (!m[1].startsWith("NEXT_PUBLIC_") && m[1] !== "NODE_ENV") offenders.push(`${full}: ${m[1]}`);
          }
        }
      }
    };
    walk("src");
    expect(offenders).toEqual([]);
  });

  it("server-only modules are never imported from client components", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, f.name);
        if (f.isDirectory()) walk(full);
        else if (/\.tsx?$/.test(f.name)) {
          const src = fs.readFileSync(full, "utf8");
          if (/^["']use client["']/m.test(src) && /@\/lib\/server\//.test(src)) offenders.push(full);
        }
      }
    };
    walk("src/components");
    expect(offenders).toEqual([]);
  });
});
