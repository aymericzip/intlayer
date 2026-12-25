import { createHmac, timingSafeEqual } from 'node:crypto';

/** Derivation label, so the signing key cannot collide with another feature's. */
const SIGNING_CONTEXT = 'intlayer.site-features.write.v1';

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

/** User and project a write token is issued for. */
type SiteFeaturesTokenSubject = { userId: string; projectId: string };

const getSignature = (
  expiresAt: number,
  { userId, projectId }: SiteFeaturesTokenSubject
): string => {
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!secret) {
    throw new Error('BETTER_AUTH_SECRET must be defined to sign write tokens');
  }

  return createHmac('sha256', `${secret}:${SIGNING_CONTEXT}`)
    .update(`${expiresAt}.${userId}.${projectId}`)
    .digest('base64url');
};

/**
 * Issues the CSRF token of the site features writes.
 *
 * The CSRF guard refuses cookie-authenticated writes of an extension origin,
 * which is random in Firefox and so cannot be trusted by name. This token
 * comes with a credentialed read: a web page of another origin cannot read it
 * (CORS), the extension can, with the access the user granted to it. It gives
 * no right by itself: the session of the same user is still required.
 */
export const signSiteFeaturesToken = (
  subject: SiteFeaturesTokenSubject
): string => {
  const expiresAt = Date.now() + TOKEN_TTL_MS;

  return `${expiresAt}.${getSignature(expiresAt, subject)}`;
};

/**
 * Whether a token was issued for this user and project, and still holds.
 *
 * @param token - Token sent back by the client.
 * @param subject - User of the session, and project to change.
 */
export const isSiteFeaturesTokenValid = (
  token: string | undefined,
  subject: SiteFeaturesTokenSubject
): boolean => {
  const [expiresAtText, signature] = token?.split('.') ?? [];
  const expiresAt = Number(expiresAtText);

  if (!signature || !(expiresAt > Date.now())) return false;

  const provided = Buffer.from(signature);
  const expected = Buffer.from(getSignature(expiresAt, subject));

  return (
    provided.length === expected.length && timingSafeEqual(provided, expected)
  );
};
