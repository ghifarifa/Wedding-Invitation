export const MAX_GUEST_NAME_INPUT_LENGTH = 80;
export const MAX_WISH_LENGTH = 500;
export const MIN_FORM_FILL_MS = 3000;
export const WISH_COOLDOWN_MS = 30_000;

/**
 * Basic configurable spam/URL patterns blocked from wish messages.
 */
const BLOCKED_URL_PATTERNS: RegExp[] = [
  /https?:\/\//i,
  /\bwww\./i,
  /\b[a-z0-9-]{2,}\.(?:com|net|org|id|co\.id|my\.id|xyz|io|me|info|biz|top|online|site|shop|link|ly|gg|tv)\b/i,
  /\bt\.me\//i,
  /\bbit\.ly\//i,
  /\bwa\.me\//i,
];

/**
 * Returns true if the message contains a URL or link-like domain.
 */
export function containsBlockedUrl(message: string): boolean {
  return BLOCKED_URL_PATTERNS.some((pattern) => pattern.test(message));
}

/**
 * Normalizes single-line guest input for DB constraints (1-80 chars).
 */
export function sanitizeNameInput(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}
