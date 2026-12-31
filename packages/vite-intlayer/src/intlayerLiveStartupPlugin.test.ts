import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => ({
    home: { key: 'home', revision: 'a', content: {} },
    settings: { key: 'settings', revision: 'c', content: {} },
  }),
}));

import {
  DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from '@intlayer/config/defaultValues';
import { LIVE_STARTUP_GLOBAL, type LiveStartup } from '@intlayer/core/live';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { HtmlTagDescriptor } from 'vite';
import type { LocaleResolverOptions } from './intlayerHtmlPreloadPlugin';
import {
  buildLiveStartupScript,
  intlayerLiveStartup,
} from './intlayerLiveStartupPlugin';

const options: LocaleResolverOptions = {
  locales: ['en', 'fr'],
  defaultLocale: 'en',
  mode: 'prefix-no-default',
  storage: {} as LocaleResolverOptions['storage'],
};

/** Runs the script on a page, answering `/state` with these revisions. */
const runScript = async (
  dictionaries: Record<string, string> | undefined,
  liveOrigin?: string,
  bodyChildren: { tagName: string; textContent: string }[] = []
) => {
  const requests: string[] = [];
  const pageWindow: { [LIVE_STARTUP_GLOBAL]?: LiveStartup } = {};
  const fetchPage = async (url: string) => {
    requests.push(url);
    if (!dictionaries) throw new Error('offline');
    return Response.json({ dictionaries });
  };

  new Function(
    'window',
    'location',
    'document',
    'fetch',
    buildLiveStartupScript(options, liveOrigin, { home: 'a', nav: 'b' })
  )(
    pageWindow,
    { pathname: '/fr/about', hostname: 'localhost', search: '' },
    {
      cookie: '',
      body: { children: bodyChildren },
      addEventListener: (_event: string, listener: () => void) => listener(),
    },
    fetchPage
  );

  const startup = pageWindow[LIVE_STARTUP_GLOBAL]!;
  const state = await startup.state;

  return {
    requests,
    state,
    startedURLs: Object.keys(startup.responses),
    isPrerendered: startup.isPrerendered,
  };
};

describe('buildLiveStartupScript', () => {
  it('requests the changed startup dictionaries, in the page locale', async () => {
    const { requests, startedURLs } = await runScript({
      home: 'a',
      nav: 'changed',
      settings: 'changed',
    });
    const navURL = '/_intlayer/dictionaries/nav/fr?revision=changed';

    expect(requests).toEqual(['/_intlayer/state', navURL]);
    expect(startedURLs).toEqual([navURL]);
  });

  it('reads the origin of `liveContent.url`', async () => {
    const { requests } = await runScript({}, 'http://localhost:4000/');

    expect(requests).toEqual(['http://localhost:4000/_intlayer/state']);
  });

  it('resolves without a state when the server is unreachable', async () => {
    expect(await runScript(undefined)).toMatchObject({
      state: undefined,
      startedURLs: [],
    });
  });

  it('tells a prerendered page from an empty one', async () => {
    const root = { tagName: 'DIV', textContent: ' ' };
    const noscript = { tagName: 'NOSCRIPT', textContent: 'Enable JavaScript' };

    expect(
      (await runScript({}, undefined, [root, noscript])).isPrerendered
    ).toBe(false);
    expect(
      (await runScript({}, undefined, [{ ...root, textContent: 'Hello' }]))
        .isPrerendered
    ).toBe(true);
  });
});

describe('intlayerLiveStartup', () => {
  const dynamicDirectory = '/app/.intlayer/dynamic_dictionary';
  const entry = `const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} = {};\n`;

  const createPlugin = (eagerDynamicImports?: Map<string, Set<string>>) => {
    const plugin = intlayerLiveStartup(
      {
        internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
        routing: { mode: 'no-prefix', storage: {} },
        liveContent: { enabled: true },
        system: { dynamicDictionariesDir: dynamicDirectory, baseDir: '/app' },
      } as unknown as IntlayerConfig,
      eagerDynamicImports
    );
    const { handler: transform } = plugin.transform as unknown as {
      handler: (
        code: string,
        moduleId: string,
        options?: { ssr?: boolean }
      ) => { code: string } | null;
    };
    const { handler: transformHtml } = plugin.transformIndexHtml as unknown as {
      handler: (
        html: string,
        context: { chunk: unknown; bundle: unknown }
      ) => HtmlTagDescriptor[] | undefined;
    };

    return { transform, transformHtml };
  };

  it('wraps the plain entry points of the browser build only', () => {
    const { transform } = createPlugin();
    const homeId = `${dynamicDirectory}/home.mjs`;

    expect(transform(entry, homeId)?.code).toContain(
      `(${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}, "home", "a");`
    );
    expect(transform(entry, homeId, { ssr: true })).toBeNull();
    expect(
      transform(`${entry}// ${QUALIFIER_DYNAMIC_TYPES_KEY}`, homeId)
    ).toBeNull();
    expect(transform(entry, `${dynamicDirectory}/unknown.mjs`)).toBeNull();
    expect(transform(entry, '/app/src/home.mjs')).toBeNull();
  });

  it('lists the startup dictionaries, through eager imports too', () => {
    const { transform, transformHtml } = createPlugin(
      new Map([['/app/src/boot.ts', new Set(['/app/src/main.ts'])]])
    );
    const homeId = `${dynamicDirectory}/home.mjs`;
    const settingsId = `${dynamicDirectory}/settings.mjs`;
    const createChunk = (fileName: string, moduleIds: string[]) => ({
      type: 'chunk',
      fileName,
      moduleIds,
      imports: [],
    });
    const bootChunk = createChunk('boot.js', ['/app/src/boot.ts']);
    const context = {
      chunk: bootChunk,
      bundle: {
        'boot.js': bootChunk,
        'main.js': createChunk('main.js', ['/app/src/main.ts', homeId]),
        'lazy.js': createChunk('lazy.js', [settingsId]),
      },
    };

    expect(transformHtml('', context)).toBeUndefined();

    transform(entry, homeId);
    transform(entry, settingsId);

    expect(transformHtml('', context)?.[0]?.children).toContain(
      'r={"home":"a"}'
    );
  });
});
