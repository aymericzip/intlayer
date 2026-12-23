import { escapeRegularExpression } from '@utils/escapeRegularExpression';

/**
 * Case-insensitive pattern of a text searched by a client. The text is taken
 * literally: `(` would throw, and a crafted pattern would stall the database.
 *
 * @param text - Text of the query string.
 */
export const createSearchPattern = (text: string): RegExp =>
  new RegExp(escapeRegularExpression(String(text)), 'i');
