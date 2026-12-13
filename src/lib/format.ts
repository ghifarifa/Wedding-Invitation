const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formats an ISO date or YYYY-MM-DD string in Indonesian locale (e.g. "Sabtu, 12 Juni 2027").
 */
export function formatIndonesianDate(value: string): string {
  const normalized = DATE_ONLY_REGEX.test(value) ? `${value}T12:00:00+07:00` : value;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

/**
 * Formats an ISO timestamp as Indonesian relative time (e.g. "2 jam lalu").
 */
export function formatRelativeTimeId(isoTimestamp: string, nowMs: number = Date.now()): string {
  const targetMs = Date.parse(isoTimestamp);
  if (Number.isNaN(targetMs)) {
    return '';
  }

  const diffSeconds = Math.max(0, Math.floor((nowMs - targetMs) / 1000));
  if (diffSeconds < 45) {
    return 'baru saja';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} menit lalu`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `${diffDays} hari lalu`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `${diffMonths} bulan lalu`;
  }

  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears} tahun lalu`;
}
