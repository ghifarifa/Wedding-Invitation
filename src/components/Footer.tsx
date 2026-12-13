import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { formatIndonesianDate } from '../lib/format';
import { BotanicalDivider } from './BotanicalOrnaments';

/**
 * Closing thank-you footer with couple signature, date, and optional credit.
 */
export function Footer() {
  const formattedDate = formatIndonesianDate(wedding.weddingDate);

  return (
    <footer
      id="footer"
      className="border-t border-terracotta/15 px-5 pt-14 pb-24 text-center sm:px-6"
    >
      <p className="text-xs font-semibold tracking-[0.24em] text-moss-deep uppercase">
        {strings.footer.closingLabel}
      </p>

      {wedding.footer.thanksText.trim() && (
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-ink/90">
          {wedding.footer.thanksText}
        </p>
      )}

      <BotanicalDivider className="my-6" />

      <p className="font-script text-4xl text-bark">{wedding.coupleShortName}</p>
      <p className="mt-1.5 font-display text-base font-medium text-bark/85">{formattedDate}</p>

      {wedding.footer.credit.trim() && (
        <p className="mt-6 text-xs text-ink/65">{wedding.footer.credit}</p>
      )}
    </footer>
  );
}
