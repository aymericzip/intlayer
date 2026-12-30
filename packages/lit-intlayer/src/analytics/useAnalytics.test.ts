// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';
import type { ReactiveController, ReactiveControllerHost } from 'lit';

const analyticsClient = vi.hoisted(() => ({
  setLocale: vi.fn(),
  trackPageView: vi.fn(),
  trackContentExposure: vi.fn(),
}));
const stopAnalyticsClient = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
  };
  return { ...config, default: config };
});
vi.mock('@intlayer/analytics/isEnabled', () => ({ isEnabled: true }));
vi.mock('@intlayer/analytics/browser', () => ({
  initAnalyticsClient: () => analyticsClient,
  buildContentExposure: (input: unknown) => input,
  stopAnalyticsClient,
}));

import { getIntlayerClient } from '../client/installIntlayer';
import { reportExposure } from './exposureSink';
import { useAnalytics } from './useAnalytics';

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useAnalytics', () => {
  it('tracks page views on load and on locale changes only', async () => {
    const controllers: ReactiveController[] = [];
    const host = {
      addController: (controller: ReactiveController) => {
        controllers.push(controller);
      },
      removeController: () => undefined,
      requestUpdate: () => undefined,
      updateComplete: Promise.resolve(true),
    } satisfies ReactiveControllerHost;

    useAnalytics(host);
    controllers[0]?.hostConnected?.();
    await flushPromises();

    expect(analyticsClient.trackPageView).toHaveBeenCalledWith({
      reason: 'initial',
    });

    getIntlayerClient().setVariant('promo');
    expect(analyticsClient.trackPageView).toHaveBeenCalledTimes(1);

    getIntlayerClient().setLocale('fr');
    expect(analyticsClient.setLocale).toHaveBeenLastCalledWith('fr');
    expect(analyticsClient.trackPageView).toHaveBeenLastCalledWith({
      reason: 'locale_change',
    });

    reportExposure({ dictionaryKey: 'home', keyPath: [] });
    expect(analyticsClient.trackContentExposure).toHaveBeenCalledOnce();

    controllers[0]?.hostDisconnected?.();
    await flushPromises();
    expect(stopAnalyticsClient).toHaveBeenCalledOnce();

    reportExposure({ dictionaryKey: 'home', keyPath: [] });
    expect(analyticsClient.trackContentExposure).toHaveBeenCalledOnce();
  });
});
