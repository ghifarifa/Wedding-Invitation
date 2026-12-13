import { useEffect, useRef, useState } from 'react';
import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';
import { copyTextToClipboard } from '../lib/clipboard';
import { SectionHeading } from './BotanicalOrnaments';

function toWhatsAppUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

/**
 * Wedding gift section with bank/e-wallet copy buttons and optional physical shipping card.
 */
export function Gifts() {
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIsError, setToastIsError] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showToast = (message: string, isError: boolean) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setToastMessage(message);
    setToastIsError(isError);
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setCopiedAccount(null);
    }, 3000);
  };

  const handleCopy = async (accountNumber: string) => {
    const ok = await copyTextToClipboard(accountNumber);
    if (ok) {
      setCopiedAccount(accountNumber);
      showToast(strings.gifts.copiedToast, false);
    } else {
      showToast(strings.errors.copyFailed, true);
    }
  };

  const { accounts, shipping } = wedding.gifts;
  const hasShipping = Boolean(shipping.recipient.trim() || shipping.address.trim());
  const waUrl = shipping.whatsapp ? toWhatsAppUrl(shipping.whatsapp) : null;

  if (accounts.length === 0 && !hasShipping) {
    return null;
  }

  return (
    <section
      id="gifts"
      aria-labelledby="gifts-heading"
      className="border-t border-terracotta/15 bg-sand/35 px-5 py-16 sm:px-6"
    >
      <SectionHeading
        title={strings.gifts.sectionTitle}
        subtitle={strings.gifts.intro}
        headingId="gifts-heading"
      />

      {/* Accessible toast feedback */}
      <div className="mb-4 min-h-[28px] text-center" aria-live="polite" role="status">
        {toastMessage && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-sm font-medium shadow-xs ${
              toastIsError
                ? 'bg-terracotta-deep text-cream'
                : 'bg-moss-deep text-cream'
            }`}
          >
            {toastMessage}
          </span>
        )}
      </div>

      {accounts.length > 0 && (
        <div
          className={`grid grid-cols-1 gap-5 ${
            accounts.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-md'
          }`}
        >
          {accounts.map((account) => {
            const isCopied = copiedAccount === account.accountNumber;

            return (
              <article
                key={`${account.provider}-${account.accountNumber}`}
                className="flex flex-col justify-between rounded-2xl border border-terracotta/25 bg-cream/90 p-6 text-center shadow-card"
              >
                <div>
                  <span className="inline-flex items-center rounded-full border border-moss/30 bg-sand/70 px-3.5 py-1 text-xs font-semibold tracking-wider text-moss-deep uppercase">
                    {account.logo || account.provider}
                  </span>

                  <p className="mt-4 font-display text-2xl font-bold tracking-wide tabular-nums text-bark">
                    {account.accountNumber}
                  </p>
                  <p className="mt-1 text-base text-ink/85">a.n. {account.accountName}</p>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => void handleCopy(account.accountNumber)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-terracotta-deep px-5 py-2.5 text-sm font-medium text-cream shadow-soft transition-colors hover:bg-bark active:scale-[0.98]"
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
                      {isCopied ? (
                        <path d="M5 13l4 4L19 7" />
                      ) : (
                        <>
                          <rect x="9" y="9" width="11" height="11" rx="2" />
                          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                        </>
                      )}
                    </svg>
                    <span>
                      {isCopied ? strings.gifts.copiedToast : strings.gifts.copyAccount}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {hasShipping && (
        <article className="mx-auto mt-6 max-w-lg rounded-2xl border border-terracotta/20 bg-cream/90 p-6 text-center shadow-card">
          <h3 className="font-display text-xl font-semibold text-bark">
            {strings.gifts.shippingTitle}
          </h3>
          {shipping.recipient.trim() && (
            <p className="mt-2 text-base font-medium text-bark">
              {strings.gifts.recipientLabel}: {shipping.recipient}
            </p>
          )}
          {shipping.address.trim() && (
            <p className="mt-1 text-base leading-relaxed text-ink/85">{shipping.address}</p>
          )}
          {shipping.whatsapp.trim() && (
            <p className="mt-3 text-sm text-moss-deep">
              {strings.gifts.whatsappLabel}:{' '}
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline decoration-terracotta/50 underline-offset-2 hover:text-bark"
                >
                  {shipping.whatsapp}
                </a>
              ) : (
                <span className="font-semibold">{shipping.whatsapp}</span>
              )}
            </p>
          )}
        </article>
      )}
    </section>
  );
}
