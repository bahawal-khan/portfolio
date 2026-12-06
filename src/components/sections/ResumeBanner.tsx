import { LuDownload, LuExternalLink, LuFileText } from "react-icons/lu";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { owner, resume } from "@/lib/content";

export function ResumeBanner() {
  return (
    <section id="resume" className="border-t border-border py-20 sm:py-24">
      <Container>
        <ScrollReveal>
          <div className="surface-card surface-card-interactive group flex flex-col items-start gap-6 rounded-2xl p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent-muted text-accent transition-all duration-300 group-hover:rotate-6 group-hover:bg-accent group-hover:text-on-accent">
                <LuFileText className="h-7 w-7" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-h2 font-medium text-text">Resume</h2>
                <p className="mt-1 text-body text-text-muted">
                  {owner.name} · {owner.role} · PDF
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={resume.resumeHref} download>
                <LuDownload className="h-4 w-4" aria-hidden="true" />
                Download
              </Button>
              <Button href={resume.resumeHref} variant="secondary">
                <LuExternalLink className="h-4 w-4" aria-hidden="true" />
                View
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
