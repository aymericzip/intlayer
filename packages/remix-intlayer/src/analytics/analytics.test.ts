import { describe, expect, it, vi } from 'bun:test';
import { createRouter } from 'remix/router';
import { intlayer } from '../middleware';
import { getAnalyticsProps, getAnalyticsSettings } from './getAnalyticsProps';
import { useTracker } from './useTracker';

vi.mock('@intlayer/engine/build', () => ({
  prepareIntlayerServer: vi.fn(() => () => undefined),
}));

vi.mock('@intlayer/entry', () => ({ getDictionaries: () => ({}) }));

const enabledConfiguration = {
  analytics: { enabled: true, flushInterval: 5000, sampleRate: 0.5 },
  auth: { clientId: 'client-id', backendURL: 'https://back.example.com' },
};

describe('getAnalyticsSettings', () => {
  it('returns the client settings when analytics is on', () => {
    expect(getAnalyticsSettings(enabledConfiguration)).toEqual({
      backendURL: 'https://back.example.com',
      clientId: 'client-id',
      flushInterval: 5000,
      sampleRate: 0.5,
    });
  });

  it('passes the log settings without their functions', () => {
    expect(
      getAnalyticsSettings({
        ...enabledConfiguration,
        log: { mode: 'disabled', prefix: '[app]', error: () => {} },
      })?.log
    ).toEqual({ mode: 'disabled', prefix: '[app]' });
  });

  it('applies the default cadence and sampling', () => {
    expect(
      getAnalyticsSettings({
        ...enabledConfiguration,
        analytics: { enabled: true },
      })
    ).toMatchObject({ flushInterval: 20_000, sampleRate: 1 });
  });

  it('passes the shared visits only when the option is on', () => {
    expect(getAnalyticsSettings(enabledConfiguration)).not.toHaveProperty(
      'crossDomain'
    );
    expect(
      getAnalyticsSettings({
        ...enabledConfiguration,
        analytics: { enabled: true, crossDomain: true },
      })
    ).toMatchObject({ crossDomain: true });
  });

  it('returns nothing when analytics is off', () => {
    expect(
      getAnalyticsSettings({
        ...enabledConfiguration,
        analytics: { enabled: false },
      })
    ).toBeUndefined();
  });

  it('returns nothing without a client id', () => {
    expect(
      getAnalyticsSettings({ ...enabledConfiguration, auth: {} })
    ).toBeUndefined();
  });
});

describe('getAnalyticsProps', () => {
  it('passes the locale of the request', async () => {
    const router = createRouter({
      middleware: [intlayer({ isDevServer: false })],
    });

    router.get('/*', () => Response.json(getAnalyticsProps()));

    const response = await router.fetch('https://example.com/fr/page');

    expect(await response.json()).toMatchObject({ locale: 'fr' });
  });
});

describe('useTracker', () => {
  it('is a no-op on the server', () => {
    expect(() => useTracker().track('signup', { value: 1 })).not.toThrow();
  });
});
