import { useEffect, useRef, useState, type FormEvent } from 'react';
import { strings } from '../content/strings.id';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  MAX_GUEST_NAME_INPUT_LENGTH,
  MIN_FORM_FILL_MS,
  sanitizeNameInput,
} from '../lib/validation';
import { SectionHeading } from './BotanicalOrnaments';

interface RsvpProps {
  initialGuestName: string;
}

interface SavedRsvp {
  guestName: string;
  attending: boolean;
  guestCount: number;
}

const RSVP_STORAGE_KEY = 'wedding_rsvp_submitted';

function readSavedRsvp(): SavedRsvp | null {
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedRsvp>;
    if (typeof parsed.guestName === 'string' && typeof parsed.attending === 'boolean') {
      return {
        guestName: parsed.guestName,
        attending: parsed.attending,
        guestCount: typeof parsed.guestCount === 'number' ? parsed.guestCount : 1,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeSavedRsvp(record: SavedRsvp): void {
  try {
    window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage failures in restricted in-app browsers.
  }
}

/**
 * RSVP confirmation form ("Konfirmasi Kehadiran") with localStorage session nudge.
 */
export function Rsvp({ initialGuestName }: RsvpProps) {
  const [savedRsvp, setSavedRsvp] = useState<SavedRsvp | null>(() => readSavedRsvp());
  const [isEditing, setIsEditing] = useState<boolean>(() => readSavedRsvp() === null);

  const [name, setName] = useState<string>(() => savedRsvp?.guestName ?? initialGuestName);
  const [attending, setAttending] = useState<boolean>(() => savedRsvp?.attending ?? true);
  const [guestCount, setGuestCount] = useState<number>(() =>
    savedRsvp && savedRsvp.guestCount >= 1 && savedRsvp.guestCount <= 5
      ? savedRsvp.guestCount
      : 1,
  );
  const [honeypot, setHoneypot] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const mountedAtRef = useRef<number>(0);

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setFormError(null);
    setStatusMessage(null);

    if (honeypot.trim().length > 0) {
      return;
    }

    if (Date.now() - mountedAtRef.current < MIN_FORM_FILL_MS) {
      setFormError(strings.rsvp.tooFast);
      return;
    }

    const cleanName = sanitizeNameInput(name);
    if (!cleanName) {
      setFormError(strings.errors.nameRequired);
      return;
    }

    if (cleanName.length > MAX_GUEST_NAME_INPUT_LENGTH) {
      setFormError(`Nama maksimal ${MAX_GUEST_NAME_INPUT_LENGTH} karakter.`);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setFormError(strings.errors.supabaseNotConfigured);
      return;
    }

    const normalizedCount = attending ? Math.min(5, Math.max(1, guestCount)) : 0;

    setIsSubmitting(true);

    // Do not chain .select() because anon has INSERT-only RLS policy on public.rsvps.
    const { error } = await supabase.from('rsvps').insert({
      guest_name: cleanName,
      attending,
      guest_count: normalizedCount,
    });

    if (error) {
      setFormError(strings.errors.generic);
      setIsSubmitting(false);
      return;
    }

    const nextSaved: SavedRsvp = {
      guestName: cleanName,
      attending,
      guestCount: normalizedCount,
    };

    writeSavedRsvp(nextSaved);
    setSavedRsvp(nextSaved);
    setIsEditing(false);
    setStatusMessage(strings.rsvp.successMessage);
    setIsSubmitting(false);
  };

  const handleStartEdit = () => {
    if (savedRsvp) {
      setName(savedRsvp.guestName);
      setAttending(savedRsvp.attending);
      if (savedRsvp.guestCount >= 1 && savedRsvp.guestCount <= 5) {
        setGuestCount(savedRsvp.guestCount);
      }
    }
    setFormError(null);
    setStatusMessage(null);
    setIsEditing(true);
  };

  return (
    <section
      id="rsvp"
      aria-labelledby="rsvp-heading"
      className="border-t border-terracotta/15 px-5 py-16 sm:px-6"
    >
      <SectionHeading title={strings.rsvp.sectionTitle} headingId="rsvp-heading" />

      <div className="mx-auto max-w-xl">
        {!isEditing && savedRsvp ? (
          <div
            aria-live="polite"
            className="rounded-2xl border border-moss/30 bg-sand/50 p-6 text-center shadow-card"
          >
            <p className="font-display text-xl font-semibold text-bark">
              {statusMessage ?? strings.rsvp.alreadySubmitted}
            </p>
            <div className="mt-4 rounded-xl border border-terracotta/15 bg-cream/90 px-4 py-3 text-sm text-ink/90">
              <p className="font-semibold text-bark">{savedRsvp.guestName}</p>
              <p className="mt-1">
                {savedRsvp.attending
                  ? `${strings.rsvp.attendYes} (${savedRsvp.guestCount} ${strings.rsvp.guestCountUnit})`
                  : strings.rsvp.attendNo}
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartEdit}
              className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-terracotta/35 bg-cream px-5 py-2 text-sm font-medium text-bark transition-colors hover:bg-sand/70"
            >
              {strings.rsvp.editButton}
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            noValidate
            className="rounded-2xl border border-terracotta/25 bg-sand/45 p-5 shadow-card sm:p-6"
          >
            {/* Honeypot field hidden from human users */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
            >
              <label htmlFor="rsvp-website">Website</label>
              <input
                id="rsvp-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="rsvp-name" className="block text-sm font-semibold text-bark">
                {strings.rsvp.nameLabel}
              </label>
              <input
                id="rsvp-name"
                type="text"
                required
                maxLength={MAX_GUEST_NAME_INPUT_LENGTH}
                placeholder={strings.rsvp.namePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-terracotta/30 bg-cream px-4 py-2.5 text-base text-ink placeholder:text-ink/45 focus:border-terracotta-deep focus:outline-none"
              />
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm font-semibold text-bark">
                {strings.rsvp.attendanceLabel}
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label
                  className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                    attending
                      ? 'border-terracotta-deep bg-cream text-bark shadow-xs'
                      : 'border-terracotta/25 bg-cream/60 text-ink/80 hover:bg-cream'
                  }`}
                >
                  <input
                    type="radio"
                    name="attending"
                    value="yes"
                    checked={attending}
                    onChange={() => setAttending(true)}
                    className="h-4 w-4 accent-terracotta-deep"
                  />
                  <span>{strings.rsvp.attendYes}</span>
                </label>

                <label
                  className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                    !attending
                      ? 'border-terracotta-deep bg-cream text-bark shadow-xs'
                      : 'border-terracotta/25 bg-cream/60 text-ink/80 hover:bg-cream'
                  }`}
                >
                  <input
                    type="radio"
                    name="attending"
                    value="no"
                    checked={!attending}
                    onChange={() => setAttending(false)}
                    className="h-4 w-4 accent-terracotta-deep"
                  />
                  <span>{strings.rsvp.attendNo}</span>
                </label>
              </div>
            </fieldset>

            {attending && (
              <div className="mt-4">
                <label htmlFor="rsvp-count" className="block text-sm font-semibold text-bark">
                  {strings.rsvp.guestCountLabel}
                </label>
                <select
                  id="rsvp-count"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-terracotta/30 bg-cream px-4 py-2.5 text-base text-ink focus:border-terracotta-deep focus:outline-none"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {num} {strings.rsvp.guestCountUnit}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div aria-live="polite" className="mt-3 min-h-[20px]">
              {formError && (
                <p role="alert" className="text-sm font-medium text-terracotta-deep">
                  {formError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-3 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-terracotta-deep px-6 py-2.5 text-base font-medium text-cream shadow-soft transition-colors hover:bg-bark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? strings.rsvp.submittingButton : strings.rsvp.submitButton}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
