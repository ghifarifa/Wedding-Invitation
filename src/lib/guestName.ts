import { strings } from '../content/strings.id';

const MAX_GUEST_NAME_LENGTH = 60;

function stripControlChars(input: string): string {
  let result = '';
  for (const ch of input) {
    const code = ch.codePointAt(0) ?? 0;
    if (code <= 0x1f || code === 0x7f) {
      result += ' ';
    } else {
      result += ch;
    }
  }
  return result;
}

function sanitizeRawGuestParam(raw: string | null): string {
  if (!raw) {
    return '';
  }

  return stripControlChars(raw)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_GUEST_NAME_LENGTH)
    .trim();
}

/**
 * Extracts, decodes, and sanitizes the `?to=` guest name query parameter.
 * Always returns plain text (never HTML) with a max length of 60 characters.
 */
export function parseGuestName(search: string = window.location.search): string {
  const params = new URLSearchParams(search);
  const cleaned = sanitizeRawGuestParam(params.get('to'));

  return cleaned.length > 0 ? cleaned : strings.cover.defaultGuestName;
}

/**
 * Returns the sanitized `?to=` guest name for form prefilling, or empty string if absent.
 */
export function getPrefillGuestName(search: string = window.location.search): string {
  const params = new URLSearchParams(search);
  return sanitizeRawGuestParam(params.get('to'));
}
