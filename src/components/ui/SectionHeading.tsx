// Every section opens the same way (number + label, title, one short line),
// so spacing and rhythm are identical down the page.
export function SectionHeading({
  number,
  label,
  title,
  description,
}: {
  number: string;
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
      <div>
        <p className="flex items-center gap-3 font-mono text-caption uppercase tracking-[0.18em] text-text-muted">
          <span className="text-accent">{number}</span>
          <span className="h-px w-8 bg-border-hover" aria-hidden="true" />
          {label}
        </p>
        <h2 className="mt-3 font-display text-h1 font-medium text-text">{title}</h2>
      </div>
      {description && <p className="max-w-sm text-balance text-body text-text-muted md:text-right">{description}</p>}
    </div>
  );
}
