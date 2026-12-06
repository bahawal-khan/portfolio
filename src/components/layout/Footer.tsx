import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuArrowUp, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { Container } from "@/components/ui/Container";
import { navLinks, owner, resume } from "@/lib/content";

const social =
  "flex h-10 w-10 items-center justify-center rounded-full border border-border-hover text-text-muted transition-all duration-200 hover:-translate-y-1 hover:border-accent hover:bg-accent hover:text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const row =
  "group flex items-center gap-3 text-body text-text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-elevated">
      <Container className="grid grid-cols-1 gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-h2 font-medium text-text">{owner.name}</p>
          <p className="mt-1 text-body text-accent">{owner.role}</p>
          <p className="mt-4 max-w-xs text-body text-text-muted">
            Building AI products from model to interface.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a href={owner.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={social}>
              <FaGithub className="h-4 w-4" />
            </a>
            <a href={owner.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={social}>
              <FaLinkedin className="h-4 w-4" />
            </a>
            <a href={`mailto:${owner.email}`} aria-label="Email" className={social}>
              <LuMail className="h-4 w-4" />
            </a>
          </div>
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <p className="font-mono text-caption uppercase tracking-[0.18em] text-text-faint">Explore</p>
          <ul className="mt-4 space-y-3">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="link-underline text-body text-text-muted transition-colors hover:text-text">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="font-mono text-caption uppercase tracking-[0.18em] text-text-faint">Contact</p>
          <ul className="mt-4 space-y-3">
            <li>
              <a href={`mailto:${owner.email}`} className={row}>
                <LuMail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="break-all">{owner.email}</span>
              </a>
            </li>
            <li>
              <a href={owner.phoneHref} className={row}>
                <LuPhone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {owner.phone}
              </a>
            </li>
            <li className="flex items-center gap-3 text-body text-text-muted">
              <LuMapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              {owner.location}
            </li>
          </ul>
          <a
            href={resume.resumeHref}
            download
            className="mt-5 inline-block rounded-md border border-border-hover px-4 py-2 text-caption font-medium text-text transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
          >
            Download Resume
          </a>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-caption text-text-faint sm:flex-row">
          <p>© {new Date().getFullYear()} {owner.name}. All rights reserved.</p>
          <a
            href="#top"
            className="group inline-flex items-center gap-2 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Back to top
            <LuArrowUp className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-1" aria-hidden="true" />
          </a>
        </Container>
      </div>
    </footer>
  );
}
