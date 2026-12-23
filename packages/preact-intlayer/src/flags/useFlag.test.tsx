import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FlagStore } from '@intlayer/core/flags';
import { render } from 'preact';
import { act } from 'preact/test-utils';

const flagStoreReference = vi.hoisted(() => ({
  current: undefined as FlagStore | undefined,
}));

// The real configuration needs esbuild, which jsdom breaks: the store runs on
// its own values
vi.mock('@intlayer/config/built', () => ({
  analytics: {},
  auth: {},
  dictionary: {},
  editor: {},
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { storage: { cookies: [], localStorage: [], headers: [] } },
  studio: {},
}));
vi.mock('@intlayer/entry/flags', () => ({ getFlags: () => ({}) }));

vi.mock('@intlayer/core/flags', async (importOriginal) => {
  const flagModule =
    await importOriginal<typeof import('@intlayer/core/flags')>();

  return {
    ...flagModule,
    getFlagStore: () => flagStoreReference.current,
    // A rule serves French visitors, else the values are those of the store
    getVisitorFlags: (context?: { locale?: string }) =>
      context?.locale === 'fr'
        ? { layout: 'french' }
        : flagStoreReference.current?.getValues(),
    // No server render: hydrating reads the values of the store
    getHydrationFlags: () => flagStoreReference.current?.getValues(),
    getDecidedHydrationFlags: () => flagStoreReference.current?.getValues(),
  };
});

/** Closes the live connection when the last listener leaves. */
const stopConnection = vi.fn();

const createLayoutStore = async (): Promise<FlagStore> => {
  const { createFlagStore } = await vi.importActual<
    typeof import('@intlayer/core/flags')
  >('@intlayer/core/flags');

  return createFlagStore({
    readInitialValues: () => ({ layout: 'grid' }),
    onFirstSubscriber: () => stopConnection,
  });
};

import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useFlag } from './useFlag';

describe('useFlag (Preact)', () => {
  let container: HTMLElement;

  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    stopConnection.mockClear();
    container = document.createElement('div');
  });

  afterEach(() => {
    render(null, container);
  });

  it('renders the value and re-renders when the flag changes', () => {
    const LayoutFlag = () => <span>{String(useFlag('layout'))}</span>;

    act(() => {
      render(<LayoutFlag />, container);
    });
    expect(container.textContent).toBe('grid');

    act(() => {
      flagStoreReference.current?.setValues({ layout: 'list' });
    });
    expect(container.textContent).toBe('list');

    act(() => {
      render(null, container);
    });
    expect(stopConnection).toHaveBeenCalledOnce();
  });

  it('decides for the locale of the provider, and again when it changes', () => {
    const LayoutFlag = () => <span>{String(useFlag('layout'))}</span>;
    const renderIn = (locale: 'en' | 'fr') =>
      act(() => {
        render(
          <IntlayerClientContext.Provider
            value={{ locale, setLocale: () => undefined }}
          >
            <LayoutFlag />
          </IntlayerClientContext.Provider>,
          container
        );
      });

    renderIn('en');
    expect(container.textContent).toBe('grid');

    renderIn('fr');
    expect(container.textContent).toBe('french');
  });
});
