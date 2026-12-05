import Image from "next/image";
import { LuArrowUpRight } from "react-icons/lu";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { owner, projects } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

export function Projects() {
  return (
    <section id="projects" className="py-20 sm:py-24">
      <Container>
        <SectionHeading number="02" label="Projects" title="Selected work" description="Agents, deep learning, RAG evaluation and classical ML." />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <ProjectCard key={project.slug} project={project} index={i} />
          ))}

          <ScrollReveal delay={0.16} className="h-full">
            <a
              href={owner.github}
              target="_blank"
              rel="noopener noreferrer"
              className="surface-card surface-card-interactive group flex h-full flex-col overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="relative flex aspect-[16/10] items-center justify-center border-b border-border bg-[var(--photo-bg)]">
                <Image
                  src="/images/github-mark.webp"
                  alt="GitHub logo"
                  width={112}
                  height={112}
                  className="h-28 w-28 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-h3 font-medium text-text">More on GitHub</h3>
                <p className="mt-2 text-body text-text-muted">Source code, experiments and work in progress.</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-caption font-medium text-accent">
                  github.com/bahawal-khan
                  <LuArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </a>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
