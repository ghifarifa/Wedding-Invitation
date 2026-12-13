import { useState } from 'react';
import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { SectionHeading } from './BotanicalOrnaments';
import { Lightbox } from './Lightbox';

/**
 * Responsive photo gallery grid (2 cols mobile, 3 cols desktop) with lightbox viewer.
 */
export function Gallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (wedding.gallery.length === 0) {
    return null;
  }

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="border-t border-terracotta/15 px-5 py-16 sm:px-6"
    >
      <SectionHeading title={strings.gallery.sectionTitle} headingId="gallery-heading" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {wedding.gallery.map((item, index) => (
          <button
            key={`${item.src}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Lihat foto ${index + 1}: ${item.alt}`}
            className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-2xl border border-terracotta/20 bg-sand/50 shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta-deep"
          >
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <Lightbox
          items={wedding.gallery}
          activeIndex={activeIndex}
          onChangeIndex={setActiveIndex}
          onClose={() => setActiveIndex(null)}
        />
      )}
    </section>
  );
}
