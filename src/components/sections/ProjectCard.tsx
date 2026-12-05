import { FaGithub } from "react-icons/fa6";
import { LuArrowUpRight } from "react-icons/lu";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { Project } from "@/lib/content";
import { ProjectCover } from "./ProjectCover";

const linkCls =
  "inline-flex items-center gap-1.5 text-caption font-medium text-text transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <ScrollReveal delay={(index % 3) * 0.08} className="h-full">
      <article
        id={project.slug}
        className="surface-card surface-card-interactive group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl"
      >
        <ProjectCover project={project} />

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-medium text-text">{project.name}</h3>
            <span className="shrink-0 rounded-full border border-accent-border bg-accent-muted px-2.5 py-0.5 text-caption text-accent">
              {project.status}
            </span>
          </div>
          <p className="mt-2 text-body text-text-muted">{project.description}</p>

          <dl className="mt-4 grid grid-cols-3 gap-2">
            {project.highlights.map((h) => (
              <div key={h.label} className="rounded-lg bg-bg-elevated-2 px-3 py-2 transition-colors group-hover:bg-accent-muted">
                <dd className="text-body font-medium leading-tight text-text">{h.value}</dd>
                <dt className="text-caption text-text-muted">{h.label}</dt>
              </div>
            ))}
          </dl>

          <ul className="mt-4 flex flex-wrap gap-1.5">
            {project.tech.slice(0, 4).map((t) => (
              <li key={t} className="rounded-md border border-border px-2 py-0.5 text-caption text-text-muted">
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex min-h-[2.5rem] items-end gap-5 pt-5">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={linkCls}>
                Live demo <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className={linkCls}>
                <FaGithub className="h-4 w-4" aria-hidden="true" /> Code
              </a>
            )}
          </div>
        </div>
      </article>
    </ScrollReveal>
  );
}
