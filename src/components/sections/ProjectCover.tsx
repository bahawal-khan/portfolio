import Image from "next/image";
import type { Project } from "@/lib/content";

// Same 16:10 frame for every project card.
export function ProjectCover({ project }: { project: Project }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-bg-elevated-2">
      {project.image && (
        <Image
          src={project.image}
          alt={project.imageAlt ?? project.name}
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          style={{ objectPosition: project.imagePosition ?? "center top" }}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
    </div>
  );
}
