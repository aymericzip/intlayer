import { sha256 } from './sha256';

/** Separates the message from its context in the hashed text, as lingui does. */
const UNIT_SEPARATOR = '\u001F';

/**
 * lingui's message id: the first 6 characters of the base64url SHA-256 of
 * `message + U+001F + context`. Matches `@lingui/message-utils`, so ids
 * computed at runtime find the messages of extracted catalogs.
 */
export const generateMessageId = (message: string, context = ''): string => {
  const digest = sha256(`${message}${UNIT_SEPARATOR}${context || ''}`);
  return btoa(String.fromCharCode(...digest))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
    .slice(0, 6);
};
