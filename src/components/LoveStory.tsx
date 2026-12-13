import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { SectionHeading } from './BotanicalOrnaments';

/**
 * Vertical timeline of the couple's story: single column on mobile, alternating left/right on md+.
 */
export function LoveStory() {
  if (wedding.loveStory.length === 0) {
    return null;
  }

  return (
    <section
      id="love-story"
      aria-labelledby="love-story-heading"
      className="border-t border-terracotta/15 bg-sand/35 px-5 py-16 sm:px-6"
    >
      <SectionHeading title={strings.loveStory.sectionTitle} headingId="love-story-heading" />

      <div className="relative mx-auto max-w-3xl">
        {/* Vertical timeline spine */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-3 w-px bg-terracotta/30 md:left-1/2 md:-translate-x-1/2"
        />

        <ol className="space-y-8">
          {wedding.loveStory.map((item, index) => {
            const isRightOnDesktop = index % 2 === 1;

            return (
              <li
                key={`${item.date}-${item.title}`}
                className="relative pl-10 md:grid md:grid-cols-2 md:items-start md:gap-10 md:pl-0"
              >
                {/* Timeline node */}
                <span
                  aria-hidden="true"
                  className="absolute top-5 left-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-cream bg-terracotta-deep shadow-xs md:left-1/2 md:-translate-x-1/2"
                />

                <article
                  className={`rounded-2xl border border-terracotta/20 bg-cream/90 p-5 shadow-card ${
                    isRightOnDesktop ? 'md:col-start-2' : 'md:col-start-1'
                  }`}
                >
                  <p className="text-xs font-semibold tracking-[0.16em] text-moss-deep uppercase">
                    {item.date}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-bark">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-ink/90">{item.text}</p>

                  {item.image.trim() && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-terracotta/15 bg-sand/40">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
