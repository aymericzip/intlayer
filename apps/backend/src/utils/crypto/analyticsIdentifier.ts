import { createHmac } from 'node:crypto';

/** Derivation label, so the key cannot collide with another feature's. */
const HASH_CONTEXT = 'intlayer.analytics.identity.v1';

/**
 * Keyed hash of an analytics identifier. An address or a user id has few
 * possible values: a plain hash could be reversed by trying them all.
 *
 * @param parts - What identifies the device or the user, in order.
 * @throws If `BETTER_AUTH_SECRET` is not defined.
 */
export const hashAnalyticsIdentifier = (...parts: string[]): string => {
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!secret) {
    throw new Error(
      'BETTER_AUTH_SECRET must be defined to hash analytics identifiers'
    );
  }

  return createHmac('sha256', `${secret}:${HASH_CONTEXT}`)
    .update(JSON.stringify(parts))
    .digest('hex');
};
