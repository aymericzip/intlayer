import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { act, render } from '@testing-library/react';
import { type FC, Suspense } from 'react';
import { renderToString } from 'react-dom/server';

vi.hoisted(() => {
  process.env.INTLAYER_NODE_TYPE_MARKDOWN = 'false';
  process.env.INTLAYER_NODE_TYPE_HTML = 'false';
});

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  analytics: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('./useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('../editor', () => ({
  ContentSelector: ({ children }: { children: unknown }) => children,
}));

vi.mock('../editor/useEditedContentRenderer', () => ({
  EditedContentRenderer: ({ children }: { children: unknown }) => children,
}));

import { DynamicDictionaryCollectorContext } from './dynamicDictionaryCollectorContext';
import {
  createDynamicDictionaryCollector,
  getTransferScript,
  readTransferredDictionary,
  TRANSFERRED_DICTIONARIES_GLOBAL,
  type TransferredDictionaries,
} from './dynamicDictionaryTransfer';
import { awaitDynamicEntry } from './dynamicEntry';
import { setDynamicEntryLocale } from './dynamicEntryLocale';
import { useDictionaryDynamic } from './useDictionaryDynamic';
import { preloadDynamic, setDynamicChunkSource } from './useLoadDynamic';

type LocaleLoaders = Record<'en' | 'fr', () => Promise<Dictionary>>;

type TransferScope = typeof globalThis & {
  [TRANSFERRED_DICTIONARIES_GLOBAL]?: TransferredDictionaries[];
};

const createChunk = (key: string, locale: 'en' | 'fr', title: string) =>
  ({ key, locale, content: { title } }) as unknown as Dictionary;

const createLoaders = (key: string): LocaleLoaders => ({
  en: vi.fn(async () => createChunk(key, 'en', `${key}-en-loaded`)),
  fr: vi.fn(async () => createChunk(key, 'fr', `${key}-fr-loaded`)),
});

const createReader =
  (key: string, loaders: LocaleLoaders): FC<{ locale: 'en' | 'fr' }> =>
  ({ locale }) => {
    const content = useDictionaryDynamic(
      loaders as never,
      key as never,
      locale as never
    ) as unknown as { title: string };

    return <span>{content.title}</span>;
  };

/** Runs a transfer script the way the browser would. */
const runTransferScript = (script: string) => {
  // oxlint-disable-next-line no-new-func -- evaluates the generated inline script
  new Function('self', script)(globalThis);
};

afterEach(() => {
  Reflect.deleteProperty(globalThis, TRANSFERRED_DICTIONARIES_GLOBAL);
  setDynamicEntryLocale(undefined);
  setDynamicChunkSource(readTransferredDictionary);
});

describe('createDynamicDictionaryCollector', () => {
  it('flushes each recorded chunk once', () => {
    const collector = createDynamicDictionaryCollector();
    const chunk = createChunk('collected', 'en', 'collected');

    expect(collector.flushScript()).toBeUndefined();

    collector.record('collected.en', chunk);
    collector.record('collected.en', chunk);
    const script = collector.flushScript();

    collector.record('collected.en', chunk);

    expect(script).toContain('"collected.en"');
    expect(collector.flushScript()).toBeUndefined();
  });

  it('escapes content that would close the script element', () => {
    const script = getTransferScript({
      'unsafe.en': createChunk('unsafe', 'en', '</script><script>alert(1)'),
    });

    expect(script).not.toContain('</script>');
    runTransferScript(script);
    expect(
      (globalThis as TransferScope)[TRANSFERRED_DICTIONARIES_GLOBAL]
    ).toEqual([
      { 'unsafe.en': createChunk('unsafe', 'en', '</script><script>alert(1)') },
    ]);
  });
});

describe('dynamic dictionary transfer', () => {
  it('records the chunks read during a server render', async () => {
    const loaders = createLoaders('transfer-record');
    const Reader = createReader('transfer-record', loaders);
    const collector = createDynamicDictionaryCollector();

    await preloadDynamic('transfer-record.fr', loaders.fr);
    renderToString(
      <DynamicDictionaryCollectorContext value={collector}>
        <Reader locale="fr" />
      </DynamicDictionaryCollectorContext>
    );

    expect(collector.flushScript()).toContain('"transfer-record.fr"');
  });

  it('loads a transferred chunk until the integration reads transfers', async () => {
    const loaders = createLoaders('transfer-unconnected');
    const Reader = createReader('transfer-unconnected', loaders);

    setDynamicChunkSource(() => undefined);
    runTransferScript(
      getTransferScript({
        'transfer-unconnected.en': createChunk(
          'transfer-unconnected',
          'en',
          'transferred'
        ),
      })
    );

    render(
      <Suspense fallback="loading">
        <Reader locale="en" />
      </Suspense>
    );

    expect(loaders.en).toHaveBeenCalled();
  });

  it('reads a transferred chunk synchronously, without loading it', () => {
    const loaders = createLoaders('transfer-read');
    const Reader = createReader('transfer-read', loaders);

    runTransferScript(
      getTransferScript({
        'transfer-read.en': createChunk('transfer-read', 'en', 'transferred'),
      })
    );

    const view = render(
      <Suspense fallback="loading">
        <Reader locale="en" />
      </Suspense>
    );

    expect(view.container.textContent).toBe('transferred');
    expect(loaders.en).not.toHaveBeenCalled();
  });

  it('never calls the loader again once a chunk has settled', async () => {
    const loaders = createLoaders('transfer-settled');
    const Reader = createReader('transfer-settled', loaders);
    const page = (
      <Suspense fallback="loading">
        <Reader locale="en" />
      </Suspense>
    );

    const view = render(page);
    await act(async () => {});
    const callsUntilSettled = vi.mocked(loaders.en).mock.calls.length;
    view.rerender(page);

    expect(view.container.textContent).toBe('transfer-settled-en-loaded');
    expect(loaders.en).toHaveBeenCalledTimes(callsUntilSettled);
  });
});

describe('awaitDynamicEntry', () => {
  it('awaits nothing before the provider renders a locale', () => {
    const loaders = createLoaders('entry-no-provider');

    expect(
      awaitDynamicEntry(loaders as never, 'entry-no-provider')
    ).toBeUndefined();
    expect(loaders.en).not.toHaveBeenCalled();
  });

  it('resolves at once when the chunk was transferred', () => {
    setDynamicEntryLocale('en');
    const loaders = createLoaders('entry-transferred');

    runTransferScript(
      getTransferScript({
        'entry-transferred.en': createChunk(
          'entry-transferred',
          'en',
          'transferred'
        ),
      })
    );

    expect(
      awaitDynamicEntry(loaders as never, 'entry-transferred')
    ).toBeUndefined();
    expect(loaders.en).not.toHaveBeenCalled();
  });

  it('loads the provider locale so the first render reads it synchronously', async () => {
    const loaders = createLoaders('entry-loaded');
    const Reader = createReader('entry-loaded', loaders);

    setDynamicEntryLocale('fr');
    await awaitDynamicEntry(loaders as never, 'entry-loaded');

    const view = render(
      <Suspense fallback="loading">
        <Reader locale="fr" />
      </Suspense>
    );

    expect(view.container.textContent).toBe('entry-loaded-fr-loaded');
    expect(loaders.fr).toHaveBeenCalledTimes(1);
    expect(loaders.en).not.toHaveBeenCalled();
  });

  it('does not wait for the fetch entry point falling back on it', async () => {
    const key = 'entry-fetch-fallback';
    const dynamicLoaders = createLoaders(key);
    // Live server down: the fetch entry point imports the dynamic one, which
    // evaluates — awaiting `awaitDynamicEntry` — before handing its loaders
    const fetchLoaders: LocaleLoaders = {
      en: dynamicLoaders.en,
      fr: async () => {
        await Promise.reject(new Error('Not Found')).catch(() => undefined);
        await awaitDynamicEntry(dynamicLoaders as never, key);

        return dynamicLoaders.fr();
      },
    };

    setDynamicEntryLocale('fr');

    const outcome = await Promise.race([
      preloadDynamic(`${key}.fr`, fetchLoaders.fr).then(() => 'loaded'),
      new Promise((resolve) => setTimeout(() => resolve('stuck'), 200)),
    ]);

    expect(outcome).toBe('loaded');
    expect(dynamicLoaders.fr).toHaveBeenCalledTimes(1);
  });
});
