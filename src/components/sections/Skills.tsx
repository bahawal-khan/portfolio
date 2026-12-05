import type { IconType } from "react-icons";
import {
  LuBot,
  LuBrainCircuit,
  LuCpu,
  LuFlaskConical,
  LuLayoutDashboard,
  LuNetwork,
  LuRocket,
  LuServer,
  LuShieldCheck,
} from "react-icons/lu";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { skillCategories, type SkillCategory } from "@/lib/content";

const icons: Record<SkillCategory["icon"], IconType> = {
  ai: LuBot,
  ml: LuBrainCircuit,
  dl: LuCpu,
  eval: LuShieldCheck,
  backend: LuServer,
  frontend: LuLayoutDashboard,
  testing: LuFlaskConical,
  system: LuNetwork,
  deploy: LuRocket,
};

export function Skills() {
  return (
    <section id="skills" className="border-y border-border bg-bg-elevated-2/40 py-20 sm:py-24">
      <Container>
        <SectionHeading number="03" label="Skills" title="What I work with" description="My skills, grouped by area." />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((c, i) => {
            const Icon = icons[c.icon];
            return (
              <ScrollReveal key={c.title} delay={(i % 3) * 0.08} className="h-full">
                <div className="surface-card surface-card-interactive group h-full rounded-2xl p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted text-accent transition-all duration-300 group-hover:bg-accent group-hover:text-on-accent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-h3 font-medium text-text">{c.title}</h3>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {c.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-md border border-border px-2.5 py-1 text-caption text-text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
