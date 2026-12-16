/** Characters kept at the end of a shortened ID. */
const SHORT_ID_LENGTH = 8;

/**
 * Shortens a long ID for display, keeping its end: `…85a73729`. The full ID
 * stays the copied value and the title.
 *
 * @param id - ID to display.
 */
export const formatShortId = (id: string): string =>
  id.length > SHORT_ID_LENGTH + 4 ? `…${id.slice(-SHORT_ID_LENGTH)}` : id;
