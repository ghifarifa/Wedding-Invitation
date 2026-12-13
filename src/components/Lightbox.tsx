import { useCallback, useEffect, useRef, type TouchEvent } from 'react';
import { strings } from '../content/strings.id';
import type { GalleryItem } from '../content/wedding.config';

interface LightboxProps {
  items: GalleryItem[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

const SWIPE_THRESHOLD_PX = 40;

/**
 * Accessible photo lightbox supporting keyboard arrows, Esc, backdrop click,
 * touch swipe navigation, and a strict focus trap.
 */
export function Lightbox({ items, activeIndex, onChangeIndex, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const count = items.length;
  const current = items[activeIndex];

  const handlePrev = useCallback(() => {
    if (count <= 1) return;
    onChangeIndex((activeIndex - 1 + count) % count);
  }, [activeIndex, count, onChangeIndex]);

  const handleNext = useCallback(() => {
    if (count <= 1) return;
    onChangeIndex((activeIndex + 1) % count);
  }, [activeIndex, count, onChangeIndex]);

  // Focus management + focus trap + keyboard navigation
  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        );

        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [handleNext, handlePrev, onClose]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    if (!touch || touchStartXRef.current === null || touchStartYRef.current === null) {
      return;
    }

    const deltaX = touch.clientX - touchStartXRef.current;
    const deltaY = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  if (!current) {
    return null;
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${strings.gallery.sectionTitle} (${activeIndex + 1} / ${count})`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink/90 p-4 backdrop-blur-xs transition-opacity duration-200 motion-reduce:transition-none"
    >
      {/* Top bar with counter and close button */}
      <div className="mb-3 flex w-full max-w-3xl items-center justify-between text-cream">
        <span className="rounded-full bg-bark/80 px-3 py-1 text-sm font-medium tabular-nums">
          {activeIndex + 1} / {count}
        </span>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={strings.gallery.closeLightbox}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-cream/25 bg-bark/80 text-cream transition-colors hover:bg-terracotta-deep"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6l-12 12" />
          </svg>
        </button>
      </div>

      {/* Main image stage */}
      <div
        className="relative flex w-full max-w-3xl items-center justify-center"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        {count > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label={strings.gallery.prevPhoto}
            className="absolute left-1 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-cream/25 bg-bark/80 text-cream shadow-soft transition-colors hover:bg-terracotta-deep sm:left-3"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}

        <figure className="flex max-h-[75dvh] flex-col items-center">
          <img
            src={current.src}
            alt={current.alt}
            className="max-h-[68dvh] w-auto max-w-full rounded-2xl border border-cream/20 bg-sand/20 object-contain shadow-soft"
          />
          {current.alt && (
            <figcaption className="mt-3 max-w-xl text-center text-sm leading-relaxed text-cream/90">
              {current.alt}
            </figcaption>
          )}
        </figure>

        {count > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label={strings.gallery.nextPhoto}
            className="absolute right-1 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-cream/25 bg-bark/80 text-cream shadow-soft transition-colors hover:bg-terracotta-deep sm:right-3"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
