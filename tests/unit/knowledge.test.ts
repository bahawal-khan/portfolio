import { describe, expect, it } from "vitest";
import { projects } from "@/lib/content";
import { buildKnowledge, PERSONA } from "@/lib/server/knowledge";

const K = buildKnowledge();

describe("chatbot knowledge base", () => {
  it("mentions every project and its repo link where there is one", () => {
    for (const p of projects) {
      expect(K).toContain(p.name);
      if (p.github) expect(K).toContain(p.github);
    }
  });

  it("includes internship, degree and final year project", () => {
    expect(K).toContain("Dartsyn");
    expect(K).toContain("University of Lahore");
    expect(K).toContain("Electricity Theft Detection and Investigation System");
  });

  it("includes the updated BankPulse numbers", () => {
    expect(K).toContain("45,211");
    expect(K).toContain("0.81");
  });

  it("does not contain removed or excluded claims", () => {
    expect(K).not.toContain("bankpulse-app.vercel.app");
  });

  it("lists the deployment platforms from the skills", () => {
    for (const d of ["Vercel", "Supabase", "Neon", "Hostinger", "Azure"]) {
      expect(K).toContain(d);
    }
  });

  it("stays small enough for the free Groq token-per-minute limit", () => {
    // ~4 chars per token: knowledge + persona must stay well under 4k tokens.
    expect((K + PERSONA).length).toBeLessThan(16_000);
  });

  it("persona forbids pretending to be the owner", () => {
    expect(PERSONA).toMatch(/NOT/);
  });
});
