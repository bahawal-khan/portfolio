import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { systemDesign } from "@/lib/content";

// Each system is a numbered list: the step, and one plain sentence about it.
export function SystemDesign() {
  return (
    <section id="system-design" className="py-20 sm:py-24">
      <Container>
        <SectionHeading number="04" label="System design" title={systemDesign.title} description={systemDesign.description} />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {systemDesign.studies.map((s, i) => (
            <ScrollReveal key={s.id} delay={(i % 2) * 0.08} className="h-full">
              <article className="surface-card surface-card-interactive h-full rounded-2xl p-6">
                <h3 className="font-display text-h3 font-medium text-text">{s.title}</h3>
                <p className="mt-1 text-body text-text-muted">{s.summary}</p>

                <ol className="mt-6">
                  {s.flow.map((f, j) => (
                    <li key={f.step} className="group/step relative flex gap-4 pb-5 last:pb-0">
                      {j < s.flow.length - 1 && (
                        <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-border-hover" aria-hidden="true" />
                      )}
                      <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent-border bg-bg-elevated font-mono text-caption text-accent transition-colors duration-200 group-hover/step:bg-accent group-hover/step:text-on-accent">
                        {j + 1}
                      </span>
                      <div className="pt-0.5">
                        <p className="text-body font-medium text-text">{f.step}</p>
                        <p className="text-caption text-text-muted">{f.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
