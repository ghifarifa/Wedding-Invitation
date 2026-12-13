import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { useCountdown } from '../hooks/useCountdown';
import { formatIndonesianDate } from '../lib/format';
import { SectionHeading } from './BotanicalOrnaments';

/**
 * Save-the-date banner with live countdown to the configured weddingDate.
 */
export function Countdown() {
  const { days, hours, minutes, seconds, isArrived } = useCountdown(wedding.weddingDate);
  const formattedDate = formatIndonesianDate(wedding.weddingDate);

  const units = [
    { label: strings.countdown.days, value: String(days) },
    { label: strings.countdown.hours, value: String(hours).padStart(2, '0') },
    { label: strings.countdown.minutes, value: String(minutes).padStart(2, '0') },
    { label: strings.countdown.seconds, value: String(seconds).padStart(2, '0') },
  ];

  return (
    <section
      id="countdown"
      aria-labelledby="countdown-heading"
      className="border-t border-terracotta/15 bg-sand/40 px-5 py-14 text-center sm:px-6"
    >
      <SectionHeading
        title={strings.countdown.sectionTitle}
        subtitle={formattedDate}
        headingId="countdown-heading"
      />

      {isArrived ? (
        <div className="mx-auto max-w-md rounded-2xl border border-moss/30 bg-cream/90 px-6 py-6 shadow-card">
          <p className="font-display text-2xl font-semibold text-moss-deep">
            {strings.countdown.arrived}
          </p>
        </div>
      ) : (
        <div
          className="mx-auto grid max-w-md grid-cols-4 gap-2.5 sm:gap-4"
          aria-label={strings.countdown.sectionTitle}
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className="flex flex-col items-center justify-center rounded-2xl border border-terracotta/25 bg-cream/90 px-2 py-4 shadow-card"
            >
              <span className="font-display text-[clamp(1.75rem,6vw,2.5rem)] leading-none font-bold tabular-nums text-bark">
                {unit.value}
              </span>
              <span className="mt-1.5 text-xs font-medium tracking-wider text-moss-deep uppercase">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
