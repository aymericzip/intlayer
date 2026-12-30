import { describe, expect, it, vi } from 'bun:test';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { storage: { cookies: [], localStorage: [], sessionStorage: [] } },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

const analyticsCalls = vi.hoisted(() => ({
  events: [] as string[],
  stopCount: 0,
}));

vi.mock('@intlayer/analytics/isEnabled', () => ({ isEnabled: true }));
vi.mock('@intlayer/analytics/browser', () => ({
  initAnalyticsClient: () => ({
    setLocale: (locale: string) =>
      analyticsCalls.events.push(`locale:${locale}`),
    trackPageView: ({ reason }: { reason: string }) =>
      analyticsCalls.events.push(`view:${reason}`),
    trackContentExposure: () => analyticsCalls.events.push('exposure'),
  }),
  buildContentExposure: (input: unknown) => input,
  stopAnalyticsClient: () => {
    analyticsCalls.stopCount++;
  },
}));

import { getIntlayerClient } from '../client/installIntlayer';
import { reportExposure } from './exposureSink';
import { useAnalytics } from './useAnalytics';

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useAnalytics', () => {
  it('records page views on load and on locale change, then stops', async () => {
    const client = getIntlayerClient();
    client.setLocale('en');

    const stop = useAnalytics();

    expect(useAnalytics()).toBe(stop);
    await flushPromises();

    client.notify();
    client.setLocale('fr');
    reportExposure({ dictionaryKey: 'home', keyPath: [] });
    stop();
    await flushPromises();
    client.setLocale('en');
    reportExposure({ dictionaryKey: 'home', keyPath: [] });

    expect(analyticsCalls.events).toEqual([
      'locale:en',
      'view:initial',
      'locale:fr',
      'view:locale_change',
      'exposure',
    ]);
    expect(analyticsCalls.stopCount).toBe(1);
  });
});
