import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { strings } from '../content/strings.id';
import { formatRelativeTimeId } from '../lib/format';
import { isSupabaseConfigured, supabase, type WishRow } from '../lib/supabase';
import {
  containsBlockedUrl,
  MAX_GUEST_NAME_INPUT_LENGTH,
  MAX_WISH_LENGTH,
  MIN_FORM_FILL_MS,
  sanitizeNameInput,
  WISH_COOLDOWN_MS,
} from '../lib/validation';
import { SectionHeading } from './BotanicalOrnaments';

interface WishesProps {
  initialGuestName: string;
}

const PAGE_SIZE = 20;
const LAST_WISH_STORAGE_KEY = 'wedding_last_wish_at';

function readLastWishTimestamp(): number {
  try {
    const raw = window.localStorage.getItem(LAST_WISH_STORAGE_KEY);
    return raw ? Number(raw) : 0;
  } catch {
    return 0;
  }
}

function writeLastWishTimestamp(ts: number): void {
  try {
    window.localStorage.setItem(LAST_WISH_STORAGE_KEY, String(ts));
  } catch {
    // Ignore storage failures in restricted in-app browsers.
  }
}

function mergeUniqueWishes(existing: WishRow[], incoming: WishRow[]): WishRow[] {
  const seen = new Set(existing.map((item) => item.id));
  const merged = [...existing];
  for (const row of incoming) {
    if (!seen.has(row.id)) {
      seen.add(row.id);
      merged.push(row);
    }
  }
  return merged;
}

async function queryWishesRange(
  offset: number,
): Promise<{ rows: WishRow[]; failed: boolean }> {
  if (!isSupabaseConfigured || !supabase) {
    return { rows: [], failed: true };
  }

  const { data, error } = await supabase
    .from('wishes')
    .select('id, guest_name, message, created_at')
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1);

  if (error) {
    return { rows: [], failed: true };
  }

  return { rows: (data ?? []) as WishRow[], failed: false };
}

/**
 * Wishes wall ("Doa & Ucapan") with form validation, optimistic updates, and 20-item pagination.
 */
export function Wishes({ initialGuestName }: WishesProps) {
  const [name, setName] = useState(initialGuestName);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [wishes, setWishes] = useState<WishRow[]>([]);
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(isSupabaseConfigured);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(() =>
    isSupabaseConfigured ? null : strings.errors.supabaseNotConfigured,
  );
  const [hasMore, setHasMore] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const mountedAtRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedAtRef.current = Date.now();
    let cancelled = false;

    if (isSupabaseConfigured) {
      void queryWishesRange(0).then(({ rows, failed }) => {
        if (cancelled) return;
        if (failed) {
          setLoadError(strings.errors.generic);
        } else {
          setWishes(rows);
          setHasMore(rows.length === PAGE_SIZE);
          setLoadError(null);
        }
        setIsLoadingInitial(false);
      });
    }

    return () => {
      cancelled = true;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleRetryLoad = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadError(strings.errors.supabaseNotConfigured);
      return;
    }

    setIsLoadingInitial(true);
    setLoadError(null);
    const { rows, failed } = await queryWishesRange(0);
    if (failed) {
      setLoadError(strings.errors.generic);
    } else {
      setWishes(rows);
      setHasMore(rows.length === PAGE_SIZE);
      setLoadError(null);
    }
    setIsLoadingInitial(false);
  }, []);

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !isSupabaseConfigured) {
      return;
    }

    setIsLoadingMore(true);
    const { rows, failed } = await queryWishesRange(wishes.length);
    if (!failed) {
      setWishes((prev) => mergeUniqueWishes(prev, rows));
      setHasMore(rows.length === PAGE_SIZE);
    } else {
      setFormError(strings.errors.generic);
    }
    setIsLoadingMore(false);
  }, [isLoadingMore, wishes.length]);

  const showToast = (text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setSuccessToast(text);
    toastTimerRef.current = window.setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setFormError(null);

    // Silent block for automated honeypot fills
    if (honeypot.trim().length > 0) {
      return;
    }

    if (Date.now() - mountedAtRef.current < MIN_FORM_FILL_MS) {
      setFormError(strings.wishes.tooFast);
      return;
    }

    const cleanName = sanitizeNameInput(name);
    const cleanMessage = message.trim();

    if (!cleanName) {
      setFormError(strings.errors.nameRequired);
      return;
    }

    if (cleanName.length > MAX_GUEST_NAME_INPUT_LENGTH) {
      setFormError(`Nama maksimal ${MAX_GUEST_NAME_INPUT_LENGTH} karakter.`);
      return;
    }

    if (!cleanMessage) {
      setFormError(strings.errors.messageRequired);
      return;
    }

    if (cleanMessage.length > MAX_WISH_LENGTH) {
      setFormError(strings.wishes.tooLong);
      return;
    }

    if (containsBlockedUrl(cleanMessage)) {
      setFormError(strings.wishes.urlRejected);
      return;
    }

    const lastSentAt = readLastWishTimestamp();
    if (lastSentAt > 0 && Date.now() - lastSentAt < WISH_COOLDOWN_MS) {
      setFormError(strings.wishes.rateLimited);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setFormError(strings.errors.supabaseNotConfigured);
      return;
    }

    setIsSubmitting(true);

    const optimisticId = `optimistic-${Date.now()}`;
    const optimisticRow: WishRow = {
      id: optimisticId,
      guest_name: cleanName,
      message: cleanMessage,
      created_at: new Date().toISOString(),
    };

    setWishes((prev) => [optimisticRow, ...prev]);
    setMessage('');

    const { data, error } = await supabase
      .from('wishes')
      .insert({
        guest_name: cleanName,
        message: cleanMessage,
      })
      .select('id, guest_name, message, created_at')
      .single();

    if (error || !data) {
      // Roll back optimistic item and restore message text on error
      setWishes((prev) => prev.filter((item) => item.id !== optimisticId));
      setMessage(cleanMessage);
      setFormError(strings.errors.generic);
      setIsSubmitting(false);
      return;
    }

    const inserted = data as WishRow;
    setWishes((prev) => prev.map((item) => (item.id === optimisticId ? inserted : item)));
    writeLastWishTimestamp(Date.now());
    showToast(strings.wishes.successToast);
    setIsSubmitting(false);
  };

  const remainingChars = MAX_WISH_LENGTH - message.length;

  return (
    <section
      id="wishes"
      aria-labelledby="wishes-heading"
      className="border-t border-terracotta/15 bg-sand/35 px-5 py-16 sm:px-6"
    >
      <SectionHeading
        title={strings.wishes.sectionTitle}
        subtitle={strings.wishes.subtitle}
        headingId="wishes-heading"
      />

      <div className="mx-auto max-w-xl">
        {/* Wish Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="rounded-2xl border border-terracotta/25 bg-cream/90 p-5 shadow-card sm:p-6"
        >
          {/* Honeypot field hidden from human users */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          >
            <label htmlFor="wish-website">Website</label>
            <input
              id="wish-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="wish-name"
              className="block text-sm font-semibold text-bark"
            >
              {strings.wishes.nameLabel}
            </label>
            <input
              id="wish-name"
              type="text"
              required
              maxLength={MAX_GUEST_NAME_INPUT_LENGTH}
              placeholder={strings.wishes.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-terracotta/30 bg-cream px-4 py-2.5 text-base text-ink placeholder:text-ink/45 focus:border-terracotta-deep focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="wish-message"
                className="block text-sm font-semibold text-bark"
              >
                {strings.wishes.messageLabel}
              </label>
              <span
                className={`text-xs tabular-nums ${
                  remainingChars < 0 ? 'font-semibold text-terracotta-deep' : 'text-ink/65'
                }`}
              >
                {message.length}/{MAX_WISH_LENGTH}
              </span>
            </div>
            <textarea
              id="wish-message"
              rows={4}
              required
              maxLength={MAX_WISH_LENGTH}
              placeholder={strings.wishes.messagePlaceholder}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full resize-y rounded-xl border border-terracotta/30 bg-cream px-4 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink/45 focus:border-terracotta-deep focus:outline-none"
            />
          </div>

          <div aria-live="polite" className="mt-3 min-h-[20px]">
            {formError && (
              <p role="alert" className="text-sm font-medium text-terracotta-deep">
                {formError}
              </p>
            )}
            {successToast && (
              <p role="status" className="text-sm font-medium text-moss-deep">
                {successToast}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-3 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-terracotta-deep px-6 py-2.5 text-base font-medium text-cream shadow-soft transition-colors hover:bg-bark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? strings.wishes.submittingButton : strings.wishes.submitButton}
          </button>
        </form>

        {/* Wishes Feed */}
        <div className="mt-8">
          {isLoadingInitial ? (
            <div className="space-y-3" aria-busy="true" aria-label="Memuat ucapan">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="animate-pulse rounded-2xl border border-terracotta/15 bg-cream/80 p-5"
                >
                  <div className="h-4 w-32 rounded bg-sand" />
                  <div className="mt-3 h-3.5 w-full rounded bg-sand/80" />
                  <div className="mt-2 h-3.5 w-4/5 rounded bg-sand/80" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="rounded-2xl border border-terracotta/25 bg-cream/90 p-6 text-center shadow-card">
              <p className="text-base text-ink/85">{loadError}</p>
              <button
                type="button"
                onClick={() => void handleRetryLoad()}
                className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border border-terracotta/35 bg-sand/60 px-5 py-2 text-sm font-medium text-bark transition-colors hover:bg-sand"
              >
                {strings.wishes.retry}
              </button>
            </div>
          ) : wishes.length === 0 ? (
            <div className="rounded-2xl border border-terracotta/20 bg-cream/80 p-6 text-center">
              <p className="font-display text-lg italic text-bark/80">
                {strings.wishes.emptyState}
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                {wishes.map((wish) => (
                  <article
                    key={wish.id}
                    className="rounded-2xl border border-terracotta/20 bg-cream/90 p-4 shadow-xs sm:p-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold break-words text-bark">
                        {wish.guest_name}
                      </h3>
                      <time
                        dateTime={wish.created_at}
                        className="text-xs text-moss-deep"
                      >
                        {formatRelativeTimeId(wish.created_at)}
                      </time>
                    </div>
                    <p className="mt-2 text-base leading-relaxed whitespace-pre-line break-words text-ink/90">
                      {wish.message}
                    </p>
                  </article>
                ))}
              </div>

              {hasMore && (
                <div className="mt-5 text-center">
                  <button
                    type="button"
                    disabled={isLoadingMore}
                    onClick={() => void handleLoadMore()}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-terracotta/35 bg-cream px-6 py-2 text-sm font-medium text-bark shadow-xs transition-colors hover:bg-sand/70 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isLoadingMore ? strings.wishes.loadingMore : strings.wishes.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
