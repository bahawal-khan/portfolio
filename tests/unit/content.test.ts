import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  aboutCards,
  contact,
  navLinks,
  owner,
  projects,
  resume,
  skillCategories,
  systemDesign,
} from "@/lib/content";

const publicFile = (p: string) => path.join(process.cwd(), "public", p);

describe("projects", () => {
  it("has the five expected projects", () => {
    expect(projects.map((p) => p.slug)).toEqual(["nexor-ai", "plantcare-ai", "rag-evaluator", "churnai", "bankpulse"]);
  });

  it("has unique slugs and names", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    expect(new Set(projects.map((p) => p.name)).size).toBe(projects.length);
  });

  it.each(projects)("$name has the required fields", (p) => {
    expect(p.description.length).toBeGreaterThan(20);
    expect(p.tech.length).toBeGreaterThan(0);
    expect(p.highlights).toHaveLength(3);
    for (const h of p.highlights) {
      expect(h.label).toBeTruthy();
      expect(h.value).toBeTruthy();
    }
  });

  it.each(projects.filter((p) => p.image))("$name image exists on disk", (p) => {
    expect(fs.existsSync(publicFile(p.image!))).toBe(true);
    expect(p.imageAlt).toBeTruthy();
  });

  it.each(projects.filter((p) => p.github))("$name GitHub link points at the owner's account", (p) => {
    expect(p.github).toMatch(/^https:\/\/github\.com\/bahawal-khan\/[\w.-]+$/);
  });

  it("every external link is https", () => {
    for (const p of projects) {
      for (const url of [p.github, p.liveUrl]) if (url) expect(url.startsWith("https://")).toBe(true);
    }
  });

  it("BankPulse has no live link and RAG evaluator has a code link", () => {
    expect(projects.find((p) => p.slug === "bankpulse")?.liveUrl).toBeUndefined();
    expect(projects.find((p) => p.slug === "rag-evaluator")?.github).toContain("document-rag-evaluator");
  });

  it("statuses match what the owner confirmed", () => {
    const status = Object.fromEntries(projects.map((p) => [p.slug, p.status]));
    expect(status).toMatchObject({
      "nexor-ai": "Built",
      "plantcare-ai": "Built",
      churnai: "Built",
      "rag-evaluator": "Live",
      bankpulse: "Live",
    });
  });
});

describe("skills", () => {
  it("has nine groups, each with items and no duplicates inside a group", () => {
    expect(skillCategories).toHaveLength(9);
    for (const c of skillCategories) {
      expect(c.items.length).toBeGreaterThan(0);
      expect(new Set(c.items).size).toBe(c.items.length);
    }
  });

  it("does not claim skills the owner excluded", () => {
    const all = skillCategories.flatMap((c) => c.items).join(" ").toLowerCase();
    for (const banned of ["microsoft office", "word", "excel"]) {
      expect(all).not.toContain(banned);
    }
  });

  it("includes the key resume skills", () => {
    const all = skillCategories.flatMap((c) => c.items);
    for (const s of ["XGBoost", "LangGraph", "FastAPI", "TensorFlow", "Pytest", "Kafka", "DeepEval", "pgvector", "Supabase", "Hostinger", "Azure", "Load Testing", "Stress Testing"]) {
      expect(all).toContain(s);
    }
  });
});

describe("site data", () => {
  it("system design studies have numbered steps with notes", () => {
    expect(systemDesign.studies.length).toBeGreaterThanOrEqual(3);
    for (const s of systemDesign.studies) {
      expect(s.flow.length).toBeGreaterThanOrEqual(3);
      for (const f of s.flow) {
        expect(f.step).toBeTruthy();
        expect(f.note).toBeTruthy();
      }
    }
  });

  it("has four about cards", () => {
    expect(aboutCards).toHaveLength(4);
  });

  it("resume file exists", () => {
    expect(fs.existsSync(publicFile(resume.resumeHref.replace(/^\//, "")))).toBe(true);
  });

  it("owner details are well formed", () => {
    expect(owner.role).toBe("Full Stack AI/ML Engineer");
    expect(owner.github).toMatch(/^https:\/\/github\.com\//);
    expect(contact).toBeDefined();
  });

  it("every nav link targets a section that exists in the page", () => {
    const sources = fs
      .readdirSync("src/components/sections")
      .map((f) => fs.readFileSync(path.join("src/components/sections", f), "utf8"))
      .join("\n");
    for (const l of navLinks) {
      expect(l.href.startsWith("#")).toBe(true);
      expect(sources).toContain(`id="${l.href.slice(1)}"`);
    }
  });
});
