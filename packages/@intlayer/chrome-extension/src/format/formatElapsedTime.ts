import { relativeTime } from 'intlayer/format';

const HOUR_IN_SECONDS = 3600;
const DAY_IN_SECONDS = 24 * HOUR_IN_SECONDS;

/**
 * Time elapsed since a date in the panel locale, e.g. "12 minutes ago".
 *
 * @param date - ISO date.
 * @param locale - Locale of the panel.
 */
export const formatElapsedTime = (date: string, locale: string): string => {
  const pastDate = new Date(date);
  const elapsedSeconds = (Date.now() - pastDate.getTime()) / 1000;
  let unit: Intl.RelativeTimeFormatUnit = 'day';

  if (elapsedSeconds < 60) unit = 'second';
  else if (elapsedSeconds < HOUR_IN_SECONDS) unit = 'minute';
  else if (elapsedSeconds < DAY_IN_SECONDS) unit = 'hour';

  return relativeTime(new Date(), pastDate, { locale, unit, numeric: 'auto' });
};
