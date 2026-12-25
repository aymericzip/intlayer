import { afterAll, describe, expect, it, vi } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const project = vi.hoisted(() => ({ dir: '' }));

vi.mock('@intlayer/config/node', () => ({
  getConfiguration: () => ({
    system: {
      baseDir: project.dir,
      mainDir: `${project.dir}/.intlayer/main`,
      navigationDir: `${project.dir}/.intlayer/navigation`,
    },
    content: { fileExtensions: ['.content.ts'] },
  }),
}));

vi.mock('@intlayer/config/utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/config/utils')>()),
  getAlias: () => ({}),
}));

vi.mock('@intlayer/engine/build', () => ({ prepareIntlayer: async () => {} }));

vi.mock('@intlayer/engine/localeRoutes', () => ({
  checkLocaleRoutes: () => {},
}));

vi.mock('metro-resolver', () => ({
  resolve: (context: Record<string, unknown>, moduleName: string) => ({
    moduleName,
    originModulePath: context.originModulePath,
    isESMImport: context.isESMImport,
    resolveRequest: context.resolveRequest,
  }),
}));

import { configMetroIntlayerSync } from './configMetroIntlayer';

project.dir = mkdtempSync(join(tmpdir(), 'intlayer-metro-'));

afterAll(() => rmSync(project.dir, { recursive: true, force: true }));

type ResolveRequest = (
  context: { originModulePath: string },
  moduleName: string,
  platform: string | null
) => unknown;

/** The `resolveRequest` of the Metro config, delegating to a marker resolver. */
const getResolveRequest = (): ResolveRequest => {
  const config = configMetroIntlayerSync(
    {
      resolver: { resolveRequest: () => 'native' },
    } as unknown as Parameters<typeof configMetroIntlayerSync>[0],
    { navigation: true }
  );

  return config.resolver?.resolveRequest as unknown as ResolveRequest;
};

describe('configMetroIntlayerSync navigation', () => {
  const navigationModule = join(
    project.dir,
    '.intlayer',
    'navigation',
    'expo-router.mjs'
  );

  it('points the application to the localized Expo Router', () => {
    const resolveRequest = getResolveRequest();

    expect(
      resolveRequest(
        { originModulePath: join(project.dir, 'app', 'index.tsx') },
        'expo-router',
        'web'
      )
    ).toEqual({ filePath: navigationModule, type: 'sourceFile' });
    expect(readFileSync(navigationModule, 'utf8')).toContain(
      'export const Link = /* @__PURE__ */ localizeComponent(nativeLink, destinationLocalizer);'
    );
  });

  it('keeps the native router for dependencies and the localized module', () => {
    const resolveRequest = getResolveRequest();

    expect(
      resolveRequest(
        {
          originModulePath: join(project.dir, 'node_modules', 'ui', 'Nav.js'),
        },
        'expo-router',
        'ios'
      )
    ).toBe('native');
    expect(
      resolveRequest(
        { originModulePath: navigationModule },
        'expo-router',
        'ios'
      )
    ).toBe('native');
  });
});

describe('configMetroIntlayerSync react-intlayer', () => {
  // The CommonJS build would bring a second copy of `@intlayer/core`
  it.each(['react-intlayer', 'react-intlayer/flags'])(
    'resolves one ES module copy of %s, from the project root',
    (moduleName) => {
      const resolveRequest = getResolveRequest();

      expect(
        resolveRequest(
          {
            originModulePath: join(
              project.dir,
              'node_modules',
              'react-native-intlayer',
              'index.cjs'
            ),
          },
          moduleName,
          'ios'
        )
      ).toEqual({
        moduleName,
        originModulePath: join(project.dir, 'package.json'),
        isESMImport: true,
        resolveRequest: undefined,
      });
    }
  );
});
