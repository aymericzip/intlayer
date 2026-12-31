import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { act, render } from '@testing-library/react';
import { Suspense } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

vi.hoisted(() => {
  process.env.INTLAYER_NODE_TYPE_MARKDOWN = 'false';
  process.env.INTLAYER_NODE_TYPE_HTML = 'false';
});

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  liveContent: { enabled: true, url: 'http://localhost:4000' },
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

import {
  applyLiveState,
  LIVE_TRANSFER_GLOBAL,
  resetLiveConnection,
  resetLiveStore,
  resolveLiveDictionary,
} from '@intlayer/core/live';
import { DynamicDictionaryCollectorContext } from './dynamicDictionaryCollectorContext';
import { createDynamicDictionaryCollector } from './dynamicDictionaryTransfer';
import { LiveContentTransfer } from './LiveContentTransfer';
import { useDictionary } from './useDictionary';

const bundledHome = {
  key: 'home',
  revision: 'build',
  content: {
    title: {
      $t: { en: 'Bundled', fr: 'Groupé' },
    },
  },
} as unknown as Dictionary;

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const HomeTitle = ({ renderedTitles }: { renderedTitles?: string[] }) => {
  const title = String(useDictionary(bundledHome, 'fr').title);
  renderedTitles?.push(title);

  return <h1>{title}</h1>;
};

/** Loads the live entry of `home` in French, as a first read would. */
const loadLiveHome = async () => {
  applyLiveState({ dictionaries: { home: 'cms-1' } });
  resolveLiveDictionary(bundledHome, 'fr');
  await flushPromises();
};

beforeEach(() => {
  resetLiveStore();
  resetLiveConnection();
  Reflect.deleteProperty(globalThis, LIVE_TRANSFER_GLOBAL);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.includes('/dictionaries/')
        ? {
            ok: true,
            json: async () => ({
              key: 'home',
              locale: 'fr',
              content: { title: 'Modifié dans le CMS' },
            }),
          }
        : { ok: false, status: 503, headers: new Headers() }
    )
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetLiveConnection();
});

describe('useDictionary with live sync', () => {
  it('re-renders when the dictionary changes in the CMS', async () => {
    const { container } = render(<HomeTitle />);

    expect(container.textContent).toBe('Groupé');

    await act(async () => {
      applyLiveState({ dictionaries: { home: 'cms-1' } });
      await flushPromises();
    });

    expect(container.textContent).toBe('Modifié dans le CMS');

    await act(async () => {
      applyLiveState({ dictionaries: { home: 'build' } });
    });

    expect(container.textContent).toBe('Groupé');
  });

  it('hydrates with the transferred content, then serves what arrived since', async () => {
    await loadLiveHome();

    const container = document.createElement('div');
    container.innerHTML = '<h1>Rendered on the server</h1>';
    (globalThis as Record<string, unknown>)[LIVE_TRANSFER_GLOBAL] = [
      {
        dictionaries: [
          {
            key: 'home',
            locale: 'fr',
            revision: 'cms-0',
            content: { title: 'Rendered on the server' },
          },
        ],
      },
    ];
    const onRecoverableError = vi.fn();
    const renderedTitles: string[] = [];

    await act(async () => {
      hydrateRoot(container, <HomeTitle renderedTitles={renderedTitles} />, {
        onRecoverableError,
      });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(renderedTitles[0]).toBe('Rendered on the server');
    expect(container.textContent).toBe('Modifié dans le CMS');
  });

  it('renders the build when nothing changed, without a second render', async () => {
    const container = document.createElement('div');
    container.innerHTML = '<h1>Groupé</h1>';
    const renderedTitles: string[] = [];

    await act(async () => {
      hydrateRoot(container, <HomeTitle renderedTitles={renderedTitles} />);
    });

    expect(renderedTitles).toEqual(['Groupé']);
  });
});

describe('LiveContentTransfer', () => {
  const page = (
    <LiveContentTransfer>
      <HomeTitle />
    </LiveContentTransfer>
  );

  const renderOnServer = (tree = page) => {
    vi.stubGlobal('window', undefined);

    try {
      return renderToString(tree);
    } finally {
      vi.unstubAllGlobals();
    }
  };

  const hydrate = async (html: string, tree = page) => {
    const container = document.createElement('div');
    document.body.append(container);
    container.innerHTML = html;
    const onRecoverableError = vi.fn();

    await act(async () => {
      hydrateRoot(container, tree, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    container.remove();

    return container;
  };

  it('hydrates the live content the server rendered', async () => {
    await loadLiveHome();
    const html = renderOnServer();

    expect(html).toStartWith('<h1>Modifié dans le CMS</h1>');

    // Another process: the browser only knows what the page carries
    resetLiveStore();
    const container = await hydrate(html);

    expect(container.innerHTML).toBe('<h1>Modifié dans le CMS</h1>');
  });

  it('hydrates the live content of a boundary, hydrated after the provider', async () => {
    const pageWithBoundary = (
      <LiveContentTransfer>
        <Suspense fallback={null}>
          <HomeTitle />
        </Suspense>
      </LiveContentTransfer>
    );

    await loadLiveHome();
    const html = renderOnServer(pageWithBoundary);

    resetLiveStore();
    const container = await hydrate(html, pageWithBoundary);

    expect(container.textContent).toBe('Modifié dans le CMS');
  });

  it('hydrates the build when nothing changed', async () => {
    const container = await hydrate(renderOnServer());

    expect(container.innerHTML).toBe('<h1>Groupé</h1>');
  });

  it('adds nothing to a page rendered in the browser only', () => {
    const { container } = render(page);

    expect(container.innerHTML).toBe('<h1>Groupé</h1>');
  });
});

describe('server render', () => {
  beforeEach(() => vi.stubGlobal('window', undefined));

  it('renders the build without a collector, so any browser hydrates it', async () => {
    await loadLiveHome();

    expect(renderToString(<HomeTitle />)).toBe('<h1>Groupé</h1>');
  });

  it('renders the live content and sends it with a collector (Next.js)', async () => {
    await loadLiveHome();
    const collector = createDynamicDictionaryCollector();

    const html = renderToString(
      <DynamicDictionaryCollectorContext.Provider value={collector}>
        <HomeTitle />
      </DynamicDictionaryCollectorContext.Provider>
    );

    expect(html).toBe('<h1>Modifié dans le CMS</h1>');

    const script = collector.flushScript();

    expect(script).toContain(`self.${LIVE_TRANSFER_GLOBAL}`);
    expect(script).toContain('Modifié dans le CMS');
    expect(script).toContain('"revision":"cms-1"');
  });
});
