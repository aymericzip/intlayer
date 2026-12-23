const DEFAULT_MINUTES = 3;
const MAX_MINUTES = 59;

/** Seconds of the `minutes` attribute, three minutes when it is not usable. */
export const toBrewSeconds = (minutes?: string): number => {
  const parsedMinutes = Number(minutes);
  const isUsable = parsedMinutes > 0 && parsedMinutes <= MAX_MINUTES;

  return Math.round((isUsable ? parsedMinutes : DEFAULT_MINUTES) * 60);
};

/** Seconds as `m:ss`. */
export const formatSeconds = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
