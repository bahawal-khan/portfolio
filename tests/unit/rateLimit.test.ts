import { beforeEach, describe, expect, it, vi } from "vitest";

const calls: { strings: string[]; values: unknown[] }[] = [];
let rowsToReturn: unknown[] = [{ id: 1 }];

vi.mock("@/lib/server/db", () => ({
  sql: () => {
    const tag = (strings: TemplateStringsArray, ...values: unknown[]) => {
      calls.push({ strings: [...strings], values });
      return Promise.resolve(rowsToReturn);
    };
    return tag;
  },
}));

import { allow, clientKey } from "@/lib/server/rateLimit";

beforeEach(() => {
  calls.length = 0;
  rowsToReturn = [{ id: 1 }];
});

describe("allow()", () => {
  it("returns true when the insert produced a row", async () => {
    expect(await allow("chat", "k", 5, 60)).toBe(true);
  });

  it("returns false when over budget (no row inserted)", async () => {
    rowsToReturn = [];
    expect(await allow("chat", "k", 5, 60)).toBe(false);
  });

  it("passes the bucket, key, window and limit as parameters (no string building)", async () => {
    const evil = "x'; DROP TABLE rate_events; --";
    await allow("chat", evil, 5, 60);
    const main = calls[0];
    expect(main.values).toContain(evil);
    expect(main.strings.join("")).not.toContain("DROP TABLE");
  });
});

describe("clientKey()", () => {
  const r = (headers: Record<string, string>) => new Request("http://x.test", { headers });

  it("is stable for the same IP", () => {
    expect(clientKey(r({ "x-forwarded-for": "1.2.3.4" }))).toBe(clientKey(r({ "x-forwarded-for": "1.2.3.4" })));
  });

  it("differs between IPs", () => {
    expect(clientKey(r({ "x-forwarded-for": "1.2.3.4" }))).not.toBe(clientKey(r({ "x-forwarded-for": "5.6.7.8" })));
  });

  it("uses the first x-forwarded-for hop", () => {
    expect(clientKey(r({ "x-forwarded-for": "1.2.3.4, 9.9.9.9" }))).toBe(clientKey(r({ "x-forwarded-for": "1.2.3.4" })));
  });

  it("never stores the raw IP", () => {
    const key = clientKey(r({ "x-forwarded-for": "203.0.113.7" }));
    expect(key).toMatch(/^[0-9a-f]{32}$/);
    expect(key).not.toContain("203");
  });

  it("falls back to x-real-ip and then 'unknown'", () => {
    expect(clientKey(r({ "x-real-ip": "8.8.8.8" }))).toBe(clientKey(r({ "x-forwarded-for": "8.8.8.8" })));
    expect(clientKey(r({}))).toMatch(/^[0-9a-f]{32}$/);
  });
});
