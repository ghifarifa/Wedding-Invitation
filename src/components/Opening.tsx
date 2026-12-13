import { forwardRef } from 'react';
import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { formatIndonesianDate } from '../lib/format';
import { BotanicalDivider } from './BotanicalOrnaments';

/**
 * Opening section with couple names, wedding date, quote, and Indonesian greeting.
 */
export const Opening = forwardRef<HTMLElement>(function Opening(_props, ref) {
  const formattedDate = formatIndonesianDate(wedding.weddingDate);

  return (
    <section
      id="opening"
      ref={ref}
      aria-labelledby="opening-heading"
      className="flex min-h-[85dvh] flex-col items-center justify-center px-5 py-16 text-center sm:px-6"
    >
      <p className="text-xs font-semibold tracking-[0.26em] text-moss-deep uppercase">
        {strings.opening.eyebrow}
      </p>

      <h2
        id="opening-heading"
        className="mt-4 font-script text-[clamp(2.5rem,8vw,3.75rem)] leading-tight font-normal text-bark"
      >
        {wedding.coupleShortName}
      </h2>

      <p className="mt-2 font-display text-lg font-medium text-bark/85">{formattedDate}</p>

      <BotanicalDivider className="my-6" />

      <p className="font-display text-lg font-semibold italic text-terracotta-deep">
        {strings.opening.bismillah}
      </p>

      <p className="mt-3 max-w-md text-base leading-relaxed text-ink/90">
        {strings.opening.greeting}
      </p>

      {wedding.quote.text && (
        <blockquote className="mt-8 w-full max-w-lg rounded-2xl border border-terracotta/20 bg-sand/65 px-6 py-6 shadow-card">
          <p className="font-display text-lg leading-relaxed italic text-bark">
            &ldquo;{wedding.quote.text}&rdquo;
          </p>
          {wedding.quote.source && (
            <footer className="mt-3 text-sm font-semibold tracking-wide text-moss-deep">
              — {wedding.quote.source}
            </footer>
          )}
        </blockquote>
      )}
    </section>
  );
});
