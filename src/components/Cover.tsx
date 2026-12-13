import { useEffect, useState } from 'react';
import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { formatIndonesianDate } from '../lib/format';
import { BotanicalDivider } from './BotanicalOrnaments';

interface CoverProps {
  guestName: string;
  onOpen: () => void;
  onClosed: () => void;
}

/**
 * Full-screen rustic cover shown before the guest opens the invitation.
 * Prefetches couple images while visible and slides up/fades away on tap.
 */
export function Cover({ guestName, onOpen, onClosed }: CoverProps) {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const prefetchPaths = [wedding.bride.photo, wedding.groom.photo].filter(Boolean);
    const preloaded: HTMLImageElement[] = prefetchPaths.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    return () => {
      preloaded.length = 0;
    };
  }, []);

  useEffect(() => {
    if (!isLeaving) {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReducedMotion ? 160 : 620;
    const timer = window.setTimeout(() => {
      onClosed();
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isLeaving, onClosed]);

  const handleOpenClick = () => {
    if (isLeaving) {
      return;
    }
    setIsLeaving(true);
    onOpen();
  };

  const formattedDate = formatIndonesianDate(wedding.weddingDate);

  return (
    <section
      aria-label={wedding.siteTitle}
      className={`fixed inset-0 z-50 flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-cream transition-all duration-600 ease-out motion-reduce:duration-150 ${
        isLeaving ? 'pointer-events-none -translate-y-full opacity-0 motion-reduce:translate-y-0' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Background cover image with warm cream veil for legible text */}
      {wedding.coverImage && (
        <img
          src={wedding.coverImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div
        aria-hidden="true"
        className="paper-grain absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,239,230,0.88)_0%,rgba(245,239,230,0.72)_58%,rgba(232,220,200,0.78)_100%)]"
      />

      {/* Centered content frame */}
      <div className="relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center px-6 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-center">
        <p className="text-xs font-semibold tracking-[0.28em] text-moss-deep uppercase">
          {strings.cover.eyebrow}
        </p>

        <BotanicalDivider className="mt-3 mb-4" />

        <h1 className="font-script text-[clamp(2.85rem,10vw,4.5rem)] leading-[1.15] font-normal text-bark">
          {wedding.coupleShortName}
        </h1>

        <p className="mt-2 font-display text-lg font-medium tracking-wide text-bark/90">
          {formattedDate}
        </p>

        {/* Personalized Guest Card */}
        <div className="mt-8 w-full max-w-[340px] rounded-2xl border border-terracotta/25 bg-cream/85 px-6 py-5 shadow-card backdrop-blur-[2px]">
          <p className="text-xs font-medium tracking-[0.16em] text-ink/75 uppercase">
            {strings.cover.toLabel}
          </p>
          <p className="mt-0.5 text-sm text-ink/80">{strings.cover.honorificLabel}</p>
          <p
            data-testid="guest-name"
            className="mt-2 font-display text-2xl leading-snug font-semibold break-words text-bark"
          >
            {guestName}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenClick}
          className="mt-8 inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-terracotta-deep px-7 py-3 text-base font-medium text-cream shadow-soft transition-colors duration-200 hover:bg-bark active:scale-[0.98]"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 8l8 5 8-5" />
            <path d="M4 8v10a2 2 0 002 2h12a2 2 0 002-2V8" />
            <path d="M4 8l8-4 8 4" />
          </svg>
          <span>{strings.cover.openButton}</span>
        </button>

        <p className="mt-3 text-xs text-ink/70">{strings.cover.openHint}</p>
      </div>
    </section>
  );
}
