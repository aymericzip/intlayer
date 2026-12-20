import { describe, expect, it } from 'bun:test';
import {
  svelteKitNavigation,
  tanstackRouterNavigation,
} from '@intlayer/config/navigationAliases';
import type { Alias, Plugin } from 'vite';
import {
  applyResolveAlias,
  intlayerNavigation,
} from './intlayerNavigationPlugin';

type ResolveId = (
  source: string,
  importer: string | undefined,
  options?: { scan?: boolean }
) => string | null;
type Load = (id: string) => string | null;

/** The `resolveId` handler of `plugin`, set with an `order`. */
const getResolveId = (plugin: Plugin): ResolveId =>
  (plugin.resolveId as unknown as { handler: ResolveId }).handler;

const plugin: Plugin = intlayerNavigation(tanstackRouterNavigation());
const resolveId = getResolveId(plugin);
const load = plugin.load as unknown as Load;

const LOCALIZED_ID = '\0intlayer-navigation:@tanstack/react-router';

describe('intlayerNavigation', () => {
  it('serves the application its router with localized navigation', () => {
    expect(resolveId('@tanstack/react-router', '/app/src/Header.tsx')).toBe(
      LOCALIZED_ID
    );
    expect(
      resolveId(
        '@tanstack/react-router',
        '/app/src/routes/about.tsx?tsr-split=component'
      )
    ).toBe(LOCALIZED_ID);
  });

  it('keeps the native router for dependencies and virtual modules', () => {
    expect(
      resolveId(
        '@tanstack/react-router',
        '/app/node_modules/@tanstack/react-start/dist/esm/index.js'
      )
    ).toBeNull();
    expect(resolveId('@tanstack/react-router', LOCALIZED_ID)).toBeNull();
    expect(
      resolveId('@tanstack/react-router', 'virtual:tanstack-start-entry')
    ).toBeNull();
    expect(resolveId('@tanstack/react-router', undefined)).toBeNull();
  });

  it('resolves ahead of the plugins resolving the router themselves', () => {
    expect(plugin.resolveId).toMatchObject({ order: 'pre' });
  });

  it('lets the dependency scan see the router', () => {
    expect(
      resolveId('@tanstack/react-router', '/app/src/Header.tsx', {
        scan: true,
      })
    ).toBeNull();
  });

  it('leaves other modules alone', () => {
    expect(
      resolveId('@tanstack/react-router-devtools', '/app/src/main.tsx')
    ).toBeNull();
  });

  it('loads the localized module', () => {
    const code = load(LOCALIZED_ID);

    expect(code).toContain('export * from "@tanstack/react-router";');
    expect(code).toContain(
      'export const Link = /* @__PURE__ */ localizeComponent(nativeLink, destinationLocalizer);'
    );
    expect(load('/app/src/Header.tsx')).toBeNull();
  });

  it('bundles the navigation runtime in SSR', () => {
    const config = plugin.config as unknown as () => {
      ssr: { noExternal: string[] };
    };

    expect(config().ssr.noExternal).toEqual([
      'react-intlayer/navigation/runtime',
    ]);
  });
});

describe('resolve.alias', () => {
  const kitRuntime = '/app/node_modules/@sveltejs/kit/src/runtime';
  const aliasEntries: Alias[] = [
    { find: /^~\//, replacement: '/app/src/' },
    { find: '$app', replacement: `${kitRuntime}/app` },
  ];

  it('rewrites a specifier as Vite does', () => {
    expect(applyResolveAlias('$app/navigation', aliasEntries)).toBe(
      `${kitRuntime}/app/navigation`
    );
    expect(applyResolveAlias('~/lib/nav', aliasEntries)).toBe(
      '/app/src/lib/nav'
    );
    expect(applyResolveAlias('$application', aliasEntries)).toBeUndefined();
  });

  it('localizes a module the alias plugin rewrote first', () => {
    const kitPlugin = intlayerNavigation(svelteKitNavigation());
    const configResolved = kitPlugin.configResolved as unknown as (config: {
      resolve: { alias: Alias[] };
    }) => void;
    const resolveKitId = getResolveId(kitPlugin);

    configResolved({ resolve: { alias: aliasEntries } });

    expect(
      resolveKitId(
        `${kitRuntime}/app/navigation`,
        '/app/src/routes/+page.svelte'
      )
    ).toBe('\0intlayer-navigation:$app/navigation');
    expect(
      resolveKitId(
        `${kitRuntime}/app/navigation`,
        '\0intlayer-navigation:$app/navigation'
      )
    ).toBeNull();
  });
});
