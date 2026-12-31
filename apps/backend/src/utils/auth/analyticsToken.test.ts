import { expect, it } from 'bun:test';
import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { jwt } from 'better-auth/plugins/jwt';
import type { JSONWebKeySet } from 'jose';
import {
  ANALYTICS_TOKEN_AUDIENCE,
  getAnalyticsTokenOptions,
} from './analyticsToken';
import { createEndUserTokenVerifier } from './endUserToken';

const BACKEND_URL = 'https://back.example.com';

it('signs a token our own analytics accept', async () => {
  const auth = betterAuth({
    baseURL: BACKEND_URL,
    secret: 'a-secret-long-enough-for-the-tests-0123456789',
    database: memoryAdapter({
      user: [],
      session: [],
      account: [],
      verification: [],
      jwks: [],
    }),
    emailAndPassword: { enabled: true },
    plugins: [jwt(getAnalyticsTokenOptions(BACKEND_URL))],
  });
  const { headers: signUpHeaders } = await auth.api.signUpEmail({
    body: { email: 'user@example.com', password: 'password', name: 'User' },
    returnHeaders: true,
  });
  const headers = new Headers({
    cookie: signUpHeaders.get('set-cookie')?.split(';')[0] ?? '',
  });

  const sessionResponse = await auth.handler(
    new Request(`${BACKEND_URL}/api/auth/get-session`, { headers })
  );
  expect(sessionResponse.headers.has('set-auth-jwt')).toBe(false);

  const { token } = await auth.api.getToken({ headers });
  const verifier = createEndUserTokenVerifier({
    fetchKeySet: async () => (await auth.api.getJwks()) as JSONWebKeySet,
  });
  const verification = await verifier.verify(token, [
    {
      jwksURL: `${BACKEND_URL}/api/auth/jwks`,
      issuer: BACKEND_URL,
      audience: ANALYTICS_TOKEN_AUDIENCE,
    },
  ]);

  if (verification.status !== 'verified') throw new Error(verification.reason);

  const { claims } = verification.endUser;
  expect(claims).toMatchObject({
    email: 'user@example.com',
    email_verified: false,
  });
  // Nothing else about the user
  expect(Object.keys(claims).sort()).toEqual([
    'aud',
    'email',
    'email_verified',
    'exp',
    'iat',
    'iss',
    'sub',
  ]);
});
