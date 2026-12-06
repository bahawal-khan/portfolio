"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuArrowDownRight, LuDownload, LuMail } from "react-icons/lu";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { TypingText } from "@/components/ui/TypingText";
import { hero, owner, resume } from "@/lib/content";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const social =
  "flex h-11 w-11 items-center justify-center rounded-full border border-border-hover text-text-muted transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:bg-accent hover:text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// Floating chips orbit the portrait; each drifts on its own timing.
const chips = [
  { label: "RAG", pos: "-left-4 top-8 sm:-left-10", delay: "0s" },
  { label: "LangGraph", pos: "-right-3 top-20 sm:-right-10", delay: "-2s" },
  { label: "FastAPI", pos: "-left-2 bottom-24 sm:-left-12", delay: "-4s" },
  { label: "Next.js", pos: "-right-2 bottom-8 sm:-right-8", delay: "-1s" },
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-x-clip">
      <Container className="grid grid-cols-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <motion.p {...rise(0.05)} className="text-body-lg text-text-muted">
            {hero.greeting}
          </motion.p>
          <motion.h1 {...rise(0.12)} className="mt-1 font-display text-display font-medium text-text">
            {owner.name}
          </motion.h1>
          <motion.p {...rise(0.2)} className="mt-3 font-display text-h2 italic text-accent">
            {owner.role}
          </motion.p>

          <motion.div {...rise(0.28)} className="mt-6 flex min-h-[3rem] items-start border-l-2 border-accent pl-4 sm:min-h-[1.75rem]">
            <TypingText lines={hero.typingLines} className="font-mono text-body text-text" />
          </motion.div>

          <motion.p {...rise(0.36)} className="mt-5 max-w-md text-body-lg text-text-muted">
            {hero.supportingText}
          </motion.p>

          <motion.div {...rise(0.44)} className="mt-8 flex flex-wrap gap-3">
            <Button href="#projects">
              View projects
              <LuArrowDownRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </Button>
            <Button href={resume.resumeHref} variant="secondary" download>
              <LuDownload className="h-4 w-4" aria-hidden="true" />
              Download Resume
            </Button>
          </motion.div>

          <motion.div {...rise(0.52)} className="mt-8 flex items-center gap-3">
            <a href={owner.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={social}>
              <FaGithub className="h-5 w-5" />
            </a>
            <a href={owner.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={social}>
              <FaLinkedin className="h-5 w-5" />
            </a>
            <a href={`mailto:${owner.email}`} aria-label="Email" className={social}>
              <LuMail className="h-5 w-5" />
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end"
        >
          <div className="group relative w-52 sm:w-60 lg:w-64">
            <div className="dot-texture pointer-events-none absolute -inset-16 -z-10" aria-hidden="true" />
            <div
              className="absolute inset-0 rotate-6 rounded-[2rem] border border-accent-border transition-transform duration-500 group-hover:rotate-12"
              aria-hidden="true"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border bg-[var(--photo-bg)]">
              <Image
                src={hero.portraitSrc}
                alt={hero.portraitAlt}
                fill
                priority
                sizes="(min-width: 1024px) 16rem, 15rem"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            {chips.map((c) => (
              <span
                key={c.label}
                style={{ animationDelay: c.delay }}
                className={`absolute ${c.pos} animate-float rounded-full border border-border-hover bg-bg-elevated px-3 py-1 font-mono text-caption text-text shadow-sm transition-colors hover:border-accent hover:text-accent`}
              >
                {c.label}
              </span>
            ))}
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
