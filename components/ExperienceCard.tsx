import Image from "next/image";
import Squiggle from "./Squiggle";
import CountUp from "./CountUp";

export type ExperienceEntry = {
  role: string;
  org: string;
  location: string;
  dates: string;
  /** One headline number that sums the role up at a glance. */
  stat: { value: string; label: string };
  /** Short always-visible explainer (used when the org needs introducing, e.g. a startup). */
  blurb?: string;
  /** Link to the org's website. */
  href?: string;
  /** Path in /public to a logo that gets stuck on the card like a sticker. */
  logo?: string;
  /** Intrinsic size of the logo file, so it keeps its shape. Defaults to square. */
  logoWidth?: number;
  logoHeight?: number;
  highlights: string[];
};

type ExperienceCardProps = {
  entry: ExperienceEntry;
  index: number;
};

export default function ExperienceCard({ entry, index }: ExperienceCardProps) {
  // cards sit very slightly crooked on desktop, like pieces of paper on a desk
  const tilt = index % 2 === 0 ? "md:-rotate-[0.7deg]" : "md:rotate-[0.7deg]";

  return (
    <article
      className={`group relative flex flex-col border border-[#171412]/15 bg-[#EDE9E2] p-6 transition-all duration-300 hover:-translate-y-1 hover:rotate-0 hover:border-[#171412]/40 md:p-8 ${tilt}`}
    >
      <div className="flex items-start justify-between gap-4 font-mono text-xs uppercase tracking-[0.12em] text-[#171412]/50">
        <p>{entry.dates}</p>
        <p className="text-right">{entry.location}</p>
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-serif text-6xl leading-none text-[#C1362B] md:text-7xl">
            <CountUp value={entry.stat.value} />
          </p>
          <p className="mt-2 max-w-[260px] font-sans text-sm leading-snug text-[#171412]/60">
            {entry.stat.label}
          </p>
        </div>
        {entry.logo && (
          <Image
            src={entry.logo}
            alt={`${entry.org} logo`}
            width={entry.logoWidth ?? 240}
            height={entry.logoHeight ?? 240}
            className={`h-auto shrink-0 rotate-6 select-none drop-shadow-[0_4px_6px_rgba(23,20,18,0.18)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 ${
              (entry.logoWidth ?? 1) / (entry.logoHeight ?? 1) > 1.3
                ? "w-32 md:w-40"
                : "w-24 md:w-28"
            }`}
          />
        )}
      </div>

      <div className="relative mt-8 self-start">
        <h3 className="font-serif text-3xl leading-tight text-[#171412] md:text-4xl">
          {entry.org}
        </h3>
        <Squiggle className="pointer-events-none absolute -bottom-3 left-0 w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>

      <p className="mt-4 self-start rounded-full border border-[#171412]/25 px-3 py-1 font-mono text-xs uppercase tracking-[0.08em] text-[#171412]/70">
        {entry.role}
      </p>

      {entry.blurb && (
        <p className="mt-5 max-w-[520px] font-sans text-[15px] leading-relaxed text-[#171412]/70">
          {entry.blurb}
        </p>
      )}
      {entry.href && (
        <a
          href={entry.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 self-start font-mono text-xs uppercase tracking-[0.07em] text-[#171412] underline decoration-[#C1362B]/60 decoration-2 underline-offset-4 transition-colors hover:decoration-[#C1362B]"
        >
          Visit {entry.org} ↗
        </a>
      )}

      <details className="group/details mt-6 border-t border-[#171412]/10 pt-4">
        <summary className="flex list-none items-center justify-between font-mono text-sm uppercase tracking-[0.1em] text-[#171412] [&::-webkit-details-marker]:hidden">
          What I did
          <span
            aria-hidden="true"
            className="text-2xl leading-none text-[#C1362B] transition-transform duration-300 group-open/details:rotate-45"
          >
            +
          </span>
        </summary>
        <ul className="mt-4 list-disc space-y-3 pl-5 font-sans text-[15px] leading-relaxed text-[#171412]/70 marker:text-[#171412]/30">
          {entry.highlights.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </details>
    </article>
  );
}
