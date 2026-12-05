"use client";

import { useEffect, useState } from "react";

// Scroll to the contact form and put the cursor in the name field.
function goToContact(e: React.MouseEvent) {
  e.preventDefault();
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  history.replaceState(null, "", "#contact");
  window.setTimeout(() => document.getElementById("cf-name")?.focus({ preventScroll: true }), 700);
}
import { LuMenu, LuX } from "react-icons/lu";
import { Container } from "@/components/ui/Container";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { navLinks, owner } from "@/lib/content";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(`#${visible[0].target.id}`);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open
          ? "border-border bg-bg/90 backdrop-blur-md"
          : "border-transparent bg-bg/0"
      }`}
    >
      <Container className="flex h-16 items-center justify-between gap-6">
        <a
          href="#top"
          className={`flex items-center gap-2.5 font-display text-h3 font-semibold text-text ${focusRing}`}
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-md bg-text font-display text-caption font-semibold text-bg"
            aria-hidden="true"
          >
            BK
          </span>
          <span className="hidden sm:inline">{owner.name}</span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={active === link.href ? "page" : undefined}
              className={`link-underline py-1 text-caption font-medium transition-colors ${focusRing} ${
                active === link.href ? "text-text" : "text-text-muted hover:text-text"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a
            href="#contact"
            onClick={goToContact}
            className={`hidden rounded-md border border-text px-4 py-2 text-caption font-medium text-text transition-all duration-200 hover:bg-text hover:text-bg sm:inline-block ${focusRing}`}
          >
            Hire me
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Toggle navigation menu"
            onClick={() => setOpen((v) => !v)}
            className={`flex h-9 w-9 items-center justify-center rounded-md border border-border text-text transition-colors hover:border-accent hover:text-accent lg:hidden ${focusRing}`}
          >
            {open ? <LuX className="h-5 w-5" /> : <LuMenu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border bg-bg lg:hidden">
          <Container className="flex flex-col py-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={active === link.href ? "page" : undefined}
                className={`border-b border-border py-4 font-display text-h3 transition-colors ${focusRing} ${
                  active === link.href ? "text-accent" : "text-text hover:text-accent"
                }`}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={(e) => {
                setOpen(false);
                goToContact(e);
              }}
              className="my-4 rounded-md bg-text py-3 text-center text-body font-medium text-bg"
            >
              Hire me
            </a>
          </Container>
        </nav>
      )}
    </header>
  );
}
