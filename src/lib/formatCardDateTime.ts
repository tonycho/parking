const SEVEN_DAYS_SEC = 7 * 24 * 60 * 60;

/** Full timestamp for tooltips / desktop tables. */
export function formatAbsoluteDateTime(
  dateInput: string | Date,
  dateLocale: string,
): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleString(dateLocale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: dateLocale.startsWith('en'),
  });
}

/**
 * Compact time for mobile list cards: relative within ~7 days, then short absolute.
 */
export function formatCardDateTime(
  dateInput: string | Date,
  dateLocale: string,
  now = new Date(),
): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(seconds);

  if (abs >= SEVEN_DAYS_SEC) {
    return date.toLocaleString(dateLocale, {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      hour: 'numeric',
      minute: '2-digit',
      hour12: dateLocale.startsWith('en'),
    });
  }

  const rtf = new Intl.RelativeTimeFormat(dateLocale, { numeric: 'auto' });

  if (abs < 60) {
    return rtf.format(seconds, 'second');
  }
  if (abs < 3600) {
    return rtf.format(Math.round(seconds / 60), 'minute');
  }
  if (abs < 86400) {
    return rtf.format(Math.round(seconds / 3600), 'hour');
  }
  return rtf.format(Math.round(seconds / 86400), 'day');
}