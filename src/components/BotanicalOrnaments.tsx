interface OrnamentProps {
  className?: string;
}

/**
 * Hand-drawn botanical leaf sprig used as a subtle rustic divider.
 */
export function BotanicalDivider({ className = '' }: OrnamentProps) {
  return (
    <div
      className={`flex items-center justify-center gap-3 text-moss ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-10 bg-terracotta/35" />
      <svg
        viewBox="0 0 48 24"
        className="h-6 w-12 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 12C14 12 20 12 24 12C28 12 34 12 42 12" strokeOpacity="0.65" />
        <path
          d="M24 12C21 7 15 5 11 7C13 11 18 13 24 12Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path
          d="M24 12C27 7 33 5 37 7C35 11 30 13 24 12Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <circle cx="24" cy="12" r="2.2" fill="#B5654A" stroke="#B5654A" />
      </svg>
      <span className="h-px w-10 bg-terracotta/35" />
    </div>
  );
}

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  headingId?: string;
}

/**
 * Consistent rustic section heading with botanical ornament.
 */
export function SectionHeading({ title, subtitle, headingId }: SectionHeadingProps) {
  return (
    <header className="mb-8 text-center">
      <h2
        id={headingId}
        className="font-display text-[clamp(1.85rem,5vw,2.5rem)] leading-tight font-semibold text-bark"
      >
        {title}
      </h2>
      <BotanicalDivider className="mt-2.5" />
      {subtitle && (
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-ink/85">{subtitle}</p>
      )}
    </header>
  );
}
