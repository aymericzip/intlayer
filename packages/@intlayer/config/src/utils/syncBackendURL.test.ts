import { describe, expect, it } from 'bun:test';
import { mergeDefaults } from './mergeDefaults';
import { readBackendURL, syncBackendURL } from './syncBackendURL';

const AUTH_URL = 'https://auth.example.com';
const STUDIO_URL = 'https://studio.example.com';

describe('readBackendURL', () => {
  it('prefers auth.backendURL, then reads studio.backendURL', () => {
    expect(
      readBackendURL({
        auth: { backendURL: AUTH_URL },
        studio: { backendURL: STUDIO_URL },
      })
    ).toBe(AUTH_URL);
    expect(
      readBackendURL({
        auth: { backendURL: '' },
        studio: { backendURL: STUDIO_URL },
      })
    ).toBe(STUDIO_URL);
    expect(readBackendURL(undefined)).toBeUndefined();
  });
});

describe('syncBackendURL', () => {
  it('sets both keys and keeps the other fields', () => {
    expect(
      syncBackendURL({
        auth: { clientId: 'client-id' },
        studio: { enabled: false, backendURL: STUDIO_URL },
      })
    ).toEqual({
      auth: { clientId: 'client-id', backendURL: STUDIO_URL },
      studio: { enabled: false, backendURL: STUDIO_URL },
    });
  });

  it('returns a configuration without backend URL as is', () => {
    const configuration = { auth: { clientId: 'client-id' } };

    expect(syncBackendURL(configuration)).toBe(configuration);
  });

  it('lets a studio.backendURL override the auth.backendURL of the defaults', () => {
    const merged = mergeDefaults(
      syncBackendURL({ studio: { backendURL: STUDIO_URL } }),
      { auth: { backendURL: AUTH_URL }, studio: { backendURL: AUTH_URL } }
    );

    expect(readBackendURL(merged)).toBe(STUDIO_URL);
  });
});
