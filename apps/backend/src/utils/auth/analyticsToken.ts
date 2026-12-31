import type { JwtOptions } from 'better-auth/plugins/jwt';

/** `aud` claim of the tokens, repeated in `@utils/intlayer-config`. */
export const ANALYTICS_TOKEN_AUDIENCE = 'intlayer-analytics';

/**
 * Options of the tokens our own apps give to `identify()`. They only prove who
 * the user is to Intlayer Analytics: no route of the backend accepts them.
 *
 * @param issuer - Public URL of the backend.
 */
export const getAnalyticsTokenOptions = (
  issuer: string | undefined
): JwtOptions => ({
  jwt: {
    issuer,
    audience: ANALYTICS_TOKEN_AUDIENCE,
    expirationTime: '1h',
    // The whole user by default. The email recognizes the team
    definePayload: ({ user }) => ({
      email: user.email,
      email_verified: user.emailVerified,
    }),
  },
  // Else every session read signs a token
  disableSettingJwtHeader: true,
});
