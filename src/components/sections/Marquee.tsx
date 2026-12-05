import { marquee } from "@/lib/content";

function Row({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  // The list is rendered twice; translating by -50% makes the loop seamless.
  const doubled = [...items, ...items];
  return (
    <div className="marquee-mask overflow-hidden">
      <ul
        className={`marquee-track flex w-max items-center gap-3 py-1.5 ${reverse ? "marquee-reverse" : ""}`}
        aria-hidden="true"
      >
        {doubled.map((item, i) => (
          <li
            key={`${item}-${i}`}
            className="whitespace-nowrap rounded-full border border-border px-5 py-2 text-body text-text-muted transition-colors duration-200 hover:border-accent hover:bg-accent-muted hover:text-accent"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Marquee() {
  return (
    <section aria-label="Technologies" className="border-y border-border py-6">
      <div className="marquee flex flex-col gap-2">
        <Row items={marquee.rowA} />
        <Row items={marquee.rowB} reverse />
      </div>
      <p className="sr-only">{[...marquee.rowA, ...marquee.rowB].join(", ")}</p>
    </section>
  );
}
