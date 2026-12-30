import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { logger } from '@logger';
import {
  exportJWK,
  generateKeyPair,
  type JSONWebKeySet,
  type JWK,
  SignJWT,
} from 'jose';
import {
  createEndUserTokenVerifier,
  type EndUserTokenIssuer,
  fetchKeySet,
  readEndUserToken,
} from './endUserToken';

const ISSUER: EndUserTokenIssuer = {
  jwksURL: 'https://auth.example.com/api/auth/jwks',
  issuer: 'https://auth.example.com',
  audience: 'restaurants',
};
const START_TIME = Date.UTC(2026, 11, 14);
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

/** Signing key with its public JWK. */
const createSigningKey = async (
  algorithm: 'RS256' | 'ES256' | 'EdDSA',
  keyId: string
) => {
  const { privateKey, publicKey } = await generateKeyPair(algorithm, {
    extractable: true,
  });
  const publicJwk: JWK = {
    ...(await exportJWK(publicKey)),
    kid: keyId,
    alg: algorithm,
  };

  return { algorithm, keyId, privateKey, publicJwk };
};

type SigningKey = Awaited<ReturnType<typeof createSigningKey>>;

/** Token signed by `key`, valid one hour from `issuedAt`. */
const signToken = (
  key: SigningKey,
  {
    issuedAt = START_TIME,
    claims = {},
    subject = 'user_alice',
    issuer = ISSUER.issuer,
    audience = ISSUER.audience,
  }: {
    issuedAt?: number;
    claims?: Record<string, unknown>;
    subject?: string;
    issuer?: string;
    audience?: string;
  } = {}
): Promise<string> =>
  new SignJWT(claims)
    .setProtectedHeader({ alg: key.algorithm, kid: key.keyId })
    .setSubject(subject)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt(Math.floor(issuedAt / 1000))
    .setExpirationTime(Math.floor((issuedAt + HOUR) / 1000))
    .sign(key.privateKey);

/** Verifier over a fake clock and a mocked key fetcher. */
const createTestVerifier = (...keySets: (JSONWebKeySet | Error)[]) => {
  const clock = { time: START_TIME };
  const loadKeySet = vi.fn<(jwksURL: string) => Promise<JSONWebKeySet>>();

  for (const keySet of keySets) {
    if (keySet instanceof Error) loadKeySet.mockRejectedValueOnce(keySet);
    else loadKeySet.mockResolvedValueOnce(keySet);
  }

  const verifier = createEndUserTokenVerifier({
    fetchKeySet: loadKeySet,
    now: () => clock.time,
  });

  return {
    clock,
    loadKeySet,
    verify: (token: string) => verifier.verify(token, [ISSUER]),
  };
};

let rsaKey: SigningKey;

beforeEach(async () => {
  vi.spyOn(logger, 'warn').mockReturnValue(logger);
  rsaKey ??= await createSigningKey('RS256', 'rsa-1');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('createEndUserTokenVerifier', () => {
  it('accepts RS256, ES256 and EdDSA tokens and returns the subject', async () => {
    const ecKey = await createSigningKey('ES256', 'ec-1');
    const edKey = await createSigningKey('EdDSA', 'ed-1');
    const { verify } = createTestVerifier({
      keys: [rsaKey.publicJwk, ecKey.publicJwk, edKey.publicJwk],
    });

    for (const key of [rsaKey, ecKey, edKey]) {
      expect(await verify(await signToken(key))).toEqual({
        status: 'verified',
        endUser: {
          subject: 'user_alice',
          issuer: ISSUER.issuer,
          claims: expect.objectContaining({ sub: 'user_alice' }),
        },
      });
    }
  });

  it('refuses a forged signature, alg none and HS256 key confusion', async () => {
    const attackerKey = await createSigningKey('RS256', 'rsa-1');
    const { verify } = createTestVerifier({ keys: [rsaKey.publicJwk] });
    const encode = (part: object) =>
      Buffer.from(JSON.stringify(part)).toString('base64url');
    const payload = {
      sub: 'user_bob',
      iss: ISSUER.issuer,
      aud: ISSUER.audience,
      exp: Math.floor((START_TIME + HOUR) / 1000),
    };
    const unsignedToken = `${encode({ alg: 'none' })}.${encode(payload)}.`;
    // The public key used as an HMAC secret
    const confusedToken = await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256', kid: 'rsa-1' })
      .sign(new TextEncoder().encode(JSON.stringify(rsaKey.publicJwk)));

    for (const token of [
      await signToken(attackerKey),
      unsignedToken,
      confusedToken,
    ]) {
      expect(await verify(token)).toEqual({
        status: 'rejected',
        reason: 'invalid',
      });
    }
  });

  it('checks the issuer, the audience, the dates and the subject', async () => {
    const { verify, clock } = createTestVerifier({ keys: [rsaKey.publicJwk] });

    expect(
      await verify(await signToken(rsaKey, { issuer: 'https://evil.com' }))
    ).toEqual({ status: 'rejected', reason: 'unknownIssuer' });
    expect(
      await verify(await signToken(rsaKey, { audience: 'other-app' }))
    ).toMatchObject({ reason: 'invalid' });
    expect(
      await verify(await signToken(rsaKey, { subject: '' }))
    ).toMatchObject({ reason: 'invalid' });
    expect(await verify('not-a-jwt')).toMatchObject({ reason: 'malformed' });

    const token = await signToken(rsaKey);

    // Expired, within the 60 s tolerance, then beyond it
    clock.time = START_TIME + HOUR + 30 * 1000;
    expect(await verify(token)).toMatchObject({ status: 'verified' });
    clock.time = START_TIME + HOUR + 2 * MINUTE;
    expect(await verify(token)).toMatchObject({ reason: 'invalid' });
  });

  it('caches the keys and refreshes them every 10 minutes in the background', async () => {
    const keySet = { keys: [rsaKey.publicJwk] };
    const { verify, clock, loadKeySet } = createTestVerifier(keySet, keySet);

    await verify(await signToken(rsaKey));
    await verify(await signToken(rsaKey));
    expect(loadKeySet).toHaveBeenCalledTimes(1);

    clock.time = START_TIME + 11 * MINUTE;
    expect(
      await verify(await signToken(rsaKey, { issuedAt: clock.time }))
    ).toMatchObject({ status: 'verified' });
    expect(loadKeySet).toHaveBeenCalledTimes(2);
  });

  it('refetches the keys for an unknown kid, at most once a minute', async () => {
    const rotatedKey = await createSigningKey('RS256', 'rsa-2');
    const otherKey = await createSigningKey('RS256', 'rsa-3');
    const { verify, clock, loadKeySet } = createTestVerifier(
      { keys: [rsaKey.publicJwk] },
      { keys: [rsaKey.publicJwk, rotatedKey.publicJwk] }
    );

    await verify(await signToken(rsaKey));
    clock.time = START_TIME + 2 * MINUTE;
    expect(
      await verify(await signToken(rotatedKey, { issuedAt: clock.time }))
    ).toMatchObject({ status: 'verified' });
    expect(loadKeySet).toHaveBeenCalledTimes(2);

    // Unknown kids cannot make the backend fetch keys on every request
    expect(
      await verify(await signToken(otherKey, { issuedAt: clock.time }))
    ).toMatchObject({ reason: 'invalid' });
    expect(loadKeySet).toHaveBeenCalledTimes(2);
  });

  it('keeps the last keys 24 hours when the provider is unreachable', async () => {
    const outage = new Error('ECONNREFUSED');
    const { verify, clock } = createTestVerifier(
      { keys: [rsaKey.publicJwk] },
      outage,
      outage,
      outage
    );

    await verify(await signToken(rsaKey));

    clock.time = START_TIME + 23 * HOUR;
    expect(
      await verify(await signToken(rsaKey, { issuedAt: clock.time }))
    ).toMatchObject({ status: 'verified' });

    clock.time = START_TIME + 25 * HOUR;
    expect(
      await verify(await signToken(rsaKey, { issuedAt: clock.time }))
    ).toEqual({ status: 'rejected', reason: 'keysUnavailable' });
  });

  it('fails closed without keys, retrying once a minute', async () => {
    const { verify, clock, loadKeySet } = createTestVerifier(
      new Error('ECONNREFUSED'),
      { keys: [rsaKey.publicJwk] }
    );
    const token = await signToken(rsaKey);

    expect(await verify(token)).toMatchObject({ reason: 'keysUnavailable' });
    expect(await verify(token)).toMatchObject({ reason: 'keysUnavailable' });
    expect(loadKeySet).toHaveBeenCalledTimes(1);

    clock.time = START_TIME + MINUTE;
    expect(await verify(token)).toMatchObject({ status: 'verified' });
  });
});

describe('fetchKeySet', () => {
  it('refuses private addresses on Intlayer Cloud, before any request', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    await expect(fetchKeySet('https://127.0.0.1/jwks')).rejects.toThrow(
      'public'
    );
    await expect(
      fetchKeySet('http://169.254.169.254/latest/meta-data')
    ).rejects.toThrow('public');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('reaches the local network when self-hosted, without redirects', async () => {
    vi.stubEnv('SELF_HOSTED', 'true');
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ keys: [] })));

    expect(await fetchKeySet('http://auth.internal/jwks')).toEqual({
      keys: [],
    });
    expect(fetchSpy.mock.calls[0]?.[1]).toMatchObject({ redirect: 'error' });
  });

  it('refuses an oversized or malformed key set', async () => {
    vi.stubEnv('SELF_HOSTED', 'true');
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('x'.repeat(70 * 1024)))
      .mockResolvedValueOnce(new Response(JSON.stringify({ key: [] })))
      .mockResolvedValueOnce(new Response('{}', { status: 404 }));

    await expect(fetchKeySet('http://auth.internal/jwks')).rejects.toThrow(
      'larger'
    );
    await expect(fetchKeySet('http://auth.internal/jwks')).rejects.toThrow(
      'keys'
    );
    await expect(fetchKeySet('http://auth.internal/jwks')).rejects.toThrow(
      '404'
    );
  });
});

describe('readEndUserToken', () => {
  it('reads the header, lower-cased by Node', () => {
    expect(readEndUserToken({ 'x-intlayer-user-token': 'jwt' })).toBe('jwt');
    expect(readEndUserToken({ 'x-intlayer-user-token': '' })).toBeUndefined();
    expect(readEndUserToken({})).toBeUndefined();
  });
});
