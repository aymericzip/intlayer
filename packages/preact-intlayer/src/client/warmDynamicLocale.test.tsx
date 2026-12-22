import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { type FunctionComponent, render } from 'preact';
import { Suspense } from 'preact/compat';
import { useState } from 'preact/hooks';
import { act } from 'preact/test-utils';

const mockConfig = vi.hoisted(() => ({
  analytics: { enabled: false },
  auth: {},
  editor: { enabled: false },
  internationalization: {
    defaultLocale: 'en',
    locales: ['en', 'fr', 'es'],
  },
  routing: {
    mode: 'prefix-no-default',
    storage: { cookies: [], localStorage: [], sessionStorage: [] },
  },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// Exposes the raw content of the chunk
vi.mock('../getDictionary', () => ({
  getDictionary: (dictionary: Dictionary) => dictionary.content,
}));

import { IntlayerProviderContent } from './IntlayerProvider';
import { useDictionaryDynamic } from './useDictionaryDynamic';

/** A per-locale loader map whose chunks load when the test says so. */
const createLoaders = (key: string) => {
  const releases = new Map<string, () => void>();

  const createLoader = (locale: string) =>
    vi.fn(
      () =>
        new Promise<Dictionary>((resolve) => {
          releases.set(locale, () =>
            resolve({
              key,
              content: { title: `${key}-${locale}` },
            } as unknown as Dictionary)
          );
        })
    );

  return {
    loaders: {
      en: createLoader('en'),
      fr: createLoader('fr'),
      es: createLoader('es'),
    },
    /** Resolves the pending chunk of a locale and flushes the renders. */
    release: (locale: string) =>
      act(async () => {
        releases.get(locale)?.();
        await new Promise((resolve) => setTimeout(resolve));
      }),
  };
};

type Loaders = ReturnType<typeof createLoaders>['loaders'];

describe('locale switch with dynamic dictionaries (Preact)', () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement('div');
  });

  afterEach(() => {
    act(() => render(null, container));
  });

  const createReader = (key: string, loaders: Loaders): FunctionComponent => {
    const Reader: FunctionComponent = () => {
      const content = useDictionaryDynamic(
        loaders as never,
        key as never
      ) as unknown as { title: string };
      const [count, setCount] = useState(0);

      return (
        <button type="button" onClick={() => setCount(count + 1)}>
          {content.title}:{count}
        </button>
      );
    };
    Reader.displayName = key;

    return Reader;
  };

  const renderPage = (locale: LocalesValues, readers: FunctionComponent[]) =>
    act(() => {
      render(
        <IntlayerProviderContent locale={locale}>
          <Suspense fallback="loading">
            {readers.map((Reader) => (
              <Reader key={Reader.displayName} />
            ))}
          </Suspense>
        </IntlayerProviderContent>,
        container
      );
    });

  it('keeps the page and its state until every chunk of the locale loads', async () => {
    const first = createLoaders('first');
    const second = createLoaders('second');
    const readers = [
      createReader('first', first.loaders),
      createReader('second', second.loaders),
    ];

    renderPage('en', readers);
    expect(container.textContent).toBe('loading');
    await first.release('en');
    await second.release('en');
    expect(container.textContent).toBe('first-en:0second-en:0');

    const button = container.querySelector('button');
    act(() => button?.click());

    renderPage('fr', readers);
    // Both start together, and the English page stays
    expect(first.loaders.fr).toHaveBeenCalledTimes(1);
    expect(second.loaders.fr).toHaveBeenCalledTimes(1);
    expect(container.textContent).toBe('first-en:1second-en:0');

    await first.release('fr');
    expect(container.textContent).toBe('first-en:1second-en:0');

    await second.release('fr');
    expect(container.textContent).toBe('first-fr:1second-fr:0');
    expect(container.querySelector('button')).toBe(button);

    // Chunks in memory: no wait on the way back
    renderPage('en', readers);
    expect(container.textContent).toBe('first-en:1second-en:0');
    expect(first.loaders.en).toHaveBeenCalledTimes(1);
  });

  it('renders the last requested locale when a switch is superseded', async () => {
    const page = createLoaders('superseded');
    const readers = [createReader('superseded', page.loaders)];

    renderPage('en', readers);
    await page.release('en');

    renderPage('fr', readers);
    renderPage('es', readers);

    await page.release('fr');
    expect(container.textContent).toBe('superseded-en:0');

    await page.release('es');
    expect(container.textContent).toBe('superseded-es:0');
  });

  it('forgets the dictionaries of unmounted components', async () => {
    const left = createLoaders('left');
    const kept = createLoaders('kept');
    const KeptReader = createReader('kept', kept.loaders);

    renderPage('en', [KeptReader, createReader('left', left.loaders)]);
    await left.release('en');
    await kept.release('en');

    renderPage('en', [KeptReader]);
    renderPage('fr', [KeptReader]);

    expect(kept.loaders.fr).toHaveBeenCalledTimes(1);
    expect(left.loaders.fr).not.toHaveBeenCalled();
  });
});
