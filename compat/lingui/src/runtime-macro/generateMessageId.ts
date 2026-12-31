import { sha256 } from './sha256';

/** Separates the message from its context in the hashed text, as lingui does. */
const UNIT_SEPARATOR = '\u001F';

/** Digest bytes that hold the 6 base64 characters of an id (36 bits). */
const ID_BYTE_LENGTH = 5;

/**
 * lingui's message id: the first 6 characters of the base64url SHA-256 of
 * `message + U+001F + context`. Matches `@lingui/message-utils`, so ids
 * computed at runtime find the messages of extracted catalogs.
 */
export const generateMessageId = (message: string, context = ''): string => {
  const digest = sha256(message + UNIT_SEPARATOR + context);
  const idBytes = Array.from(digest).slice(0, ID_BYTE_LENGTH);

  return btoa(String.fromCharCode(...idBytes))
    .slice(0, 6)
    .replaceAll('+', '-')
    .replaceAll('/', '_');
};
