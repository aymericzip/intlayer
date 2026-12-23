/** Count of the compat card before any click. */
export const DEFAULT_COMPAT_COUNT = 0;

/** The count as the query of the frame URL. */
export const toSearchParams = (count: number): string =>
  new URLSearchParams({ count: String(count) }).toString();

/** Reads the count back from the frame URL: a whole number, 0 or more. */
export const parseSearchParams = (searchParams: URLSearchParams): number => {
  const count = Number(searchParams.get('count'));

  return Number.isInteger(count) && count >= 0 ? count : DEFAULT_COMPAT_COUNT;
};
