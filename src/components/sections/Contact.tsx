import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuFileText, LuMail } from "react-icons/lu";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contact, owner, resume } from "@/lib/content";
import { ContactForm } from "./ContactForm";

const linkCard =
  "surface-card surface-card-interactive group flex items-center gap-3.5 rounded-lg px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function ContactLink({
  href,
  icon,
  label,
  value,
  external = true,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      className={linkCard}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-accent-border bg-accent-muted text-accent transition-transform duration-200 group-hover:scale-105">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-caption text-text-faint">{label}</span>
        <span className="block truncate text-body text-text">{value}</span>
      </span>
    </a>
  );
}

export function Contact() {
  return (
    <section id="contact" className="border-t border-border py-20 sm:py-24">
      <Container>
        <SectionHeading
          number="05"
          label="Contact"
          title={contact.headline}
          description={contact.text}
        />

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <ScrollReveal className="lg:col-span-3">
            <ContactForm />
          </ScrollReveal>

          <ScrollReveal delay={0.08} className="lg:col-span-2">
            <div className="flex flex-col gap-3">
              <ContactLink
                href={`mailto:${owner.email}`}
                icon={<LuMail className="h-5 w-5" aria-hidden="true" />}
                label="Email"
                value={owner.email}
                external={false}
              />
              <ContactLink
                href={owner.linkedin}
                icon={<FaLinkedin className="h-5 w-5" aria-hidden="true" />}
                label="LinkedIn"
                value="Connect with me"
              />
              <ContactLink
                href={owner.github}
                icon={<FaGithub className="h-5 w-5" aria-hidden="true" />}
                label="GitHub"
                value="bahawal-khan"
              />
              <ContactLink
                href={resume.resumeHref}
                icon={<LuFileText className="h-5 w-5" aria-hidden="true" />}
                label="Resume"
                value="Download Resume (PDF)"
                external={false}
              />
              <p className="mt-2 px-1 text-caption text-text-faint">
                Prefer chat? The assistant in the corner can answer questions or pass a message along.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
