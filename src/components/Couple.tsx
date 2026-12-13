import { strings } from '../content/strings.id';
import { wedding, type CoupleMember } from '../content/wedding.config';
import { SectionHeading } from './BotanicalOrnaments';

interface CoupleCardProps {
  member: CoupleMember;
  lineageLabel: string;
}

function formatInstagramHandle(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, '');
  const lastSegment = trimmed.split('/').pop();
  if (!lastSegment) {
    return 'Instagram';
  }
  return lastSegment.startsWith('@') ? lastSegment : `@${lastSegment}`;
}

function CoupleCard({ member, lineageLabel }: CoupleCardProps) {
  const hasInstagram = member.instagram.trim().length > 0;

  return (
    <article className="flex flex-col items-center rounded-2xl border border-terracotta/20 bg-sand/45 px-5 py-7 text-center shadow-card">
      <div className="aspect-[4/5] w-44 overflow-hidden rounded-t-full rounded-b-2xl border-2 border-terracotta/30 bg-cream shadow-soft sm:w-48">
        <img
          src={member.photo}
          alt={member.fullName}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
      </div>

      <h3 className="mt-5 font-display text-[clamp(1.5rem,4.5vw,1.85rem)] leading-snug font-semibold text-bark">
        {member.fullName}
      </h3>

      <p className="mt-2 text-sm font-medium text-moss-deep">{lineageLabel}</p>
      <p className="mt-0.5 text-base text-ink/90">
        {member.fatherName} &amp; {member.motherName}
      </p>

      {hasInstagram && (
        <a
          href={member.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-terracotta/30 bg-cream/90 px-4 py-1.5 text-sm font-medium text-bark transition-colors hover:border-terracotta hover:bg-cream"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 text-terracotta-deep"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
          </svg>
          <span>{formatInstagramHandle(member.instagram)}</span>
        </a>
      )}
    </article>
  );
}

/**
 * Couple profile section showing bride and groom cards.
 */
export function Couple() {
  return (
    <section
      id="couple"
      aria-labelledby="couple-heading"
      className="border-t border-terracotta/15 px-5 py-16 sm:px-6"
    >
      <SectionHeading title={strings.couple.sectionTitle} headingId="couple-heading" />

      <div className="flex flex-col items-stretch gap-6 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-4">
        <CoupleCard member={wedding.bride} lineageLabel={strings.couple.brideDaughterOf} />

        <div
          className="flex items-center justify-center py-1 font-script text-4xl text-terracotta-deep md:px-1"
          aria-hidden="true"
        >
          {strings.couple.andLabel}
        </div>

        <CoupleCard member={wedding.groom} lineageLabel={strings.couple.groomSonOf} />
      </div>
    </section>
  );
}
