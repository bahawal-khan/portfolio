import type { IconType } from "react-icons";
import { LuBriefcase, LuGraduationCap, LuLayers, LuSparkles } from "react-icons/lu";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { aboutCards } from "@/lib/content";

const icons: Record<(typeof aboutCards)[number]["icon"], IconType> = {
  study: LuGraduationCap,
  work: LuBriefcase,
  build: LuLayers,
  focus: LuSparkles,
};

export function About() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <Container>
        <SectionHeading number="01" label="About" title="Who I am" description="Student, intern, and builder of AI products." />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {aboutCards.map((c, i) => {
            const Icon = icons[c.icon];
            return (
              <ScrollReveal key={c.label} delay={i * 0.07} className="h-full">
                <div className="surface-card surface-card-interactive group h-full rounded-2xl p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-muted text-accent transition-all duration-300 group-hover:rotate-6 group-hover:bg-accent group-hover:text-on-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-5 font-mono text-caption uppercase tracking-[0.16em] text-text-faint">{c.label}</p>
                  <h3 className="mt-1 font-display text-h3 font-medium text-text">{c.title}</h3>
                  <p className="mt-2 text-body text-text-muted">{c.note}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
