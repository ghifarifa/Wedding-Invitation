import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { formatIndonesianDate } from '../lib/format';
import { SectionHeading } from './BotanicalOrnaments';

/**
 * Event cards displaying Akad, Resepsi, times in 24h WIB/WITA/WIT, venue, and Google Maps link.
 */
export function Events() {
  if (wedding.events.length === 0) {
    return null;
  }

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="border-t border-terracotta/15 px-5 py-16 sm:px-6"
    >
      <SectionHeading title={strings.events.sectionTitle} headingId="events-heading" />

      <div
        className={`grid grid-cols-1 gap-6 ${
          wedding.events.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-md'
        }`}
      >
        {wedding.events.map((event) => {
          const timeRange = event.endTime
            ? `${event.startTime} – ${event.endTime} ${event.timezoneLabel}`
            : `${event.startTime} ${event.timezoneLabel}`;

          return (
            <article
              key={event.id}
              className="flex flex-col justify-between rounded-2xl border border-terracotta/25 bg-sand/50 p-6 text-center shadow-card"
            >
              <div>
                <h3 className="font-display text-2xl font-semibold text-bark">{event.title}</h3>

                <div className="mt-4 space-y-2 text-base text-ink/90">
                  <p className="font-medium text-bark">{formatIndonesianDate(event.date)}</p>
                  <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-moss-deep">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    <span>{timeRange}</span>
                  </p>
                </div>

                <div className="my-4 h-px w-full bg-terracotta/15" aria-hidden="true" />

                <p className="font-display text-lg font-semibold text-bark">{event.venueName}</p>
                <p className="mt-1 text-base leading-relaxed text-ink/85">{event.address}</p>
              </div>

              {event.mapsUrl.trim() && (
                <div className="mt-6">
                  <a
                    href={event.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-terracotta-deep px-5 py-2.5 text-sm font-medium text-cream shadow-soft transition-colors hover:bg-bark"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10z" />
                      <circle cx="12" cy="11" r="2.2" />
                    </svg>
                    <span>{strings.events.openMaps}</span>
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
