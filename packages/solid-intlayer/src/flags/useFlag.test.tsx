import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FlagStore } from '@intlayer/core/flags';
import { render } from '@solidjs/web';
import { createSignal } from 'solid-js';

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
import { getContextProvider } from '../solidCompat';
import { useFlag } from './useFlag';

/** Lets the effects of a Solid update run. */
const flushEffects = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useFlag (Solid)', () => {
  let dispose: VoidFunction | undefined;

  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    stopConnection.mockClear();
  });

  afterEach(() => {
    dispose?.();
    dispose = undefined;
    document.body.innerHTML = '';
  });

  it('renders the value and updates when the flag changes', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    const LayoutFlag = () => {
      const layout = useFlag('layout');

      return <span>{String(layout())}</span>;
    };

    dispose = render(() => <LayoutFlag />, container);
    await flushEffects();
    expect(container.textContent).toBe('grid');

    flagStoreReference.current?.setValues({ layout: 'list' });
    await flushEffects();
    expect(container.textContent).toBe('list');

    dispose();
    dispose = undefined;
    expect(stopConnection).toHaveBeenCalledOnce();
  });

  it('decides for the locale of the provider, and again when it changes', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    const [locale, setLocale] = createSignal('en');
    const Provider = getContextProvider(IntlayerClientContext);
    const LayoutFlag = () => {
      const layout = useFlag('layout');

      return <span>{String(layout())}</span>;
    };

    dispose = render(
      () => (
        <Provider
          value={{ locale: locale as () => 'en', setLocale: () => undefined }}
        >
          <LayoutFlag />
        </Provider>
      ),
      container
    );
    await flushEffects();
    expect(container.textContent).toBe('grid');

    setLocale('fr');
    await flushEffects();
    expect(container.textContent).toBe('french');

    // The change of the flag is compared with the value on screen
    setLocale('en');
    await flushEffects();
    flagStoreReference.current?.setValues({ layout: 'list' });
    await flushEffects();
    expect(container.textContent).toBe('list');
  });
});
