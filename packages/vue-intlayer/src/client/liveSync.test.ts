import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  createApp,
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  Suspense,
  toDisplayString,
} from 'vue';
import { renderToString } from 'vue/server-renderer';

const mockConfig = vi.hoisted(() => ({
  liveContent: { enabled: true, url: 'http://localhost:4000' },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', storage: [] },
  analytics: { enabled: false },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// The plugins of the binding are not under test: plain interpretation
vi.mock('../getDictionary', async () => ({
  getDictionary: (await import('@intlayer/core/interpreter')).getDictionary,
}));

import {
  applyLiveState,
  createLiveTransferCollector,
  resetLiveConnection,
  resetLiveStore,
  resolveLiveDictionary,
} from '@intlayer/core/live';
import { installIntlayer } from './installIntlayer';
import { useDictionary } from './useDictionary';
import { useDictionaryDynamic } from './useDictionaryDynamic';

const bundledHome = {
  key: 'home',
  revision: 'build',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'Bundled', fr: 'Groupé' },
    },
  },
} as unknown as Dictionary;

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const HomeTitle = defineComponent({
  setup: () => {
    const content = useDictionary(bundledHome, 'fr') as unknown as {
      title: unknown;
    };

    return () => h('h1', toDisplayString(content.title));
  },
});

let container: HTMLElement;
let unmount: (() => void) | undefined;

beforeEach(() => {
  resetLiveStore();
  resetLiveConnection();
  container = document.createElement('div');
  vi.stubGlobal('EventSource', undefined);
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
  unmount?.();
  resetLiveConnection();
  vi.unstubAllGlobals();
});

describe('useDictionary with live sync (Vue)', () => {
  it('updates when the dictionary changes in the CMS', async () => {
    const app = createApp(HomeTitle);
    app.mount(container);
    unmount = () => app.unmount();

    expect(container.textContent).toBe('Groupé');

    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();
    await nextTick();

    expect(container.textContent).toBe('Modifié dans le CMS');
  });

  it('renders what the server rendered before it is mounted', async () => {
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    // The entry loads once a mounted component reads the key
    const first = createApp(HomeTitle);
    first.mount(container);
    await flushPromises();
    first.unmount();

    const renderedTitles: string[] = [];
    const RecordedTitle = defineComponent({
      setup: () => {
        const content = useDictionary(bundledHome, 'fr') as unknown as {
          title: unknown;
        };

        return () => {
          renderedTitles.push(toDisplayString(content.title));
          return h('h1', toDisplayString(content.title));
        };
      },
    });
    const app = createApp(RecordedTitle);
    app.mount(document.createElement('div'));
    unmount = () => app.unmount();
    await nextTick();

    expect(renderedTitles).toEqual(['Groupé', 'Modifié dans le CMS']);
  });
});

describe('server render with a collector (Vue)', () => {
  const loadFrench = async () =>
    ({ key: 'home', revision: 'build', content: { title: 'Groupé' } }) as never;

  const DynamicTitle = defineComponent({
    setup: async () => {
      const content = (await useDictionaryDynamic(
        { en: loadFrench, fr: loadFrench } as never,
        'home' as never,
        'fr' as never
      )) as unknown as { title: unknown };

      return () => h('h2', toDisplayString(content.title));
    },
  });

  const Page = defineComponent({
    render: () => [h(HomeTitle), h(DynamicTitle)],
  });

  const renderPage = async (withCollector: boolean) => {
    vi.stubGlobal('window', undefined);
    const app = createSSRApp(Page);
    const collector = withCollector ? createLiveTransferCollector() : undefined;
    installIntlayer(app, { locale: 'fr', liveTransferCollector: collector });

    return { html: await renderToString(app), record: collector?.close() };
  };

  beforeEach(async () => {
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    resolveLiveDictionary(bundledHome, 'fr');
    await flushPromises();
  });

  it('renders the live content and collects it', async () => {
    const { html, record } = await renderPage(true);

    expect(html).toContain('<h1>Modifié dans le CMS</h1>');
    expect(html).toContain('<h2>Modifié dans le CMS</h2>');
    expect(record?.dictionaries).toHaveLength(1);
  });

  it('renders the build when nothing sends the content', async () => {
    // After a live render: dynamic content is never shared between renders
    await renderPage(true);
    const { html } = await renderPage(false);

    expect(html).toContain('<h1>Groupé</h1>');
    expect(html).toContain('<h2>Groupé</h2>');
  });
});

describe('useDictionaryDynamic with live sync (Vue)', () => {
  it('updates when the dictionary changes in the CMS', async () => {
    // Per-locale chunk, as `importMode: 'dynamic'` emits it
    const loadFrench = async () =>
      ({
        key: 'home',
        revision: 'build',
        content: { title: 'Groupé' },
      }) as unknown as Dictionary;

    const DynamicHomeTitle = defineComponent({
      setup: async () => {
        const content = (await useDictionaryDynamic(
          { en: loadFrench, fr: loadFrench } as never,
          'home' as never,
          'fr' as never
        )) as unknown as { title: unknown };

        return () => h('h1', toDisplayString(content.title));
      },
    });

    const app = createApp({
      render: () => h(Suspense, null, { default: () => h(DynamicHomeTitle) }),
    });
    app.mount(container);
    unmount = () => app.unmount();
    await flushPromises();
    await nextTick();

    expect(container.textContent).toBe('Groupé');

    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();
    await nextTick();

    expect(container.textContent).toBe('Modifié dans le CMS');
  });
});
