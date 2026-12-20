import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from 'vite';

const COMPONENT_PATH = '/app/src/Home.tsx';
const OTHER_COMPONENT_PATH = '/app/src/About.tsx';

const {
  buildDictionaryMock,
  extractContentMock,
  getConfigurationMock,
  getUnmergedDictionariesMock,
  writeExtractedContentMock,
} = vi.hoisted(() => ({
  buildDictionaryMock: vi.fn(),
  extractContentMock: vi.fn(),
  getConfigurationMock: vi.fn(),
  getUnmergedDictionariesMock: vi.fn(),
  writeExtractedContentMock: vi.fn(),
}));

vi.mock('@intlayer/babel', () => ({
  detectPackageName: () => 'react-intlayer',
  extractContent: extractContentMock,
  getExtractPluginOptions: () => ({
    enabled: true,
    filesList: [COMPONENT_PATH, OTHER_COMPONENT_PATH],
  }),
  writeExtractedContent: writeExtractedContentMock,
}));

vi.mock('@intlayer/config/node', () => ({
  getConfiguration: getConfigurationMock,
}));

vi.mock('@intlayer/engine/build', () => ({
  buildDictionary: buildDictionaryMock,
}));

vi.mock('@intlayer/dictionaries-entry/unmerged', () => ({
  getUnmergedDictionaries: getUnmergedDictionariesMock,
}));

const { getCompilableModule, intlayerCompiler } =
  await import('./IntlayerCompilerPlugin');

const createConfig = (saveComponents: boolean): IntlayerConfig =>
  ({
    compiler: {
      enabled: true,
      output: './{{key}}.content.json',
      saveComponents,
    },
    internationalization: { defaultLocale: 'en' },
    log: { mode: 'disabled' },
    system: { unmergedDictionariesDir: '/app/.intlayer/unmerged_dictionaries' },
  }) as unknown as IntlayerConfig;

type TransformHook = (code: string, moduleId: string) => Promise<unknown>;

/** Creates the plugin and runs `configResolved` the way Vite would. */
const setupCompiler = async ({
  saveComponents = false,
  isDev = true,
}: {
  saveComponents?: boolean;
  isDev?: boolean;
} = {}): Promise<{ plugin: Plugin; transform: TransformHook }> => {
  getConfigurationMock.mockReturnValue(createConfig(saveComponents));

  const plugin = intlayerCompiler() as Plugin;
  const configResolved = plugin.configResolved as unknown as (viteConfig: {
    env: { DEV: boolean };
    root: string;
    plugins: Plugin[];
  }) => Promise<void>;

  await configResolved({
    env: { DEV: isDev },
    root: '/app',
    plugins: [plugin],
  });

  return { plugin, transform: plugin.transform as TransformHook };
};

/** Runs `configResolved` then `transform` the way Vite would in dev. */
const transformComponent = async (
  saveComponents: boolean,
  moduleId: string = COMPONENT_PATH
): Promise<void> => {
  const { transform } = await setupCompiler({ saveComponents });
  await transform('export const Home = () => <p>Add 1</p>;', moduleId);
};

/** Makes `extractContent` report one dictionary per file, keyed by file. */
const extractOneDictionaryPerFile = (
  getContent: (filePath: string) => Record<string, string> = () => ({
    title: 'Title',
  })
): void => {
  extractContentMock.mockImplementation(
    async (
      filePath: string,
      _packageName: string,
      options: {
        onExtract: (result: {
          key: string;
          content: Record<string, string>;
          filePath: string;
        }) => Promise<void>;
      }
    ) => {
      const key = filePath.endsWith('Home.tsx') ? 'home' : 'about';
      await options.onExtract({ key, content: getContent(filePath), filePath });
      return { transformedCode: `// ${key}`, extractedContentMap: {} };
    }
  );
};

/** Makes `writeExtractedContent` report every dictionary as changed. */
const writeEveryDictionary = (): void => {
  writeExtractedContentMock.mockImplementation(
    async (_content: Record<string, string>, key: string) => ({
      absolutePath: `/app/${key}.content.json`,
      dictionaryToBuild: {
        key,
        content: {},
        filePath: `${key}.content.json`,
      } satisfies Dictionary,
      movedDictionaries: [],
    })
  );
};

describe('intlayerCompiler transform', () => {
  beforeEach(() => {
    extractContentMock.mockReset();
    extractContentMock.mockResolvedValue(undefined);
  });

  it('keeps the transformation in memory when saveComponents is false', async () => {
    await transformComponent(false);

    expect(extractContentMock).toHaveBeenCalledWith(
      COMPONENT_PATH,
      'react-intlayer',
      expect.objectContaining({ declarationOnly: true })
    );
  });

  it('writes the component back when saveComponents is true', async () => {
    await transformComponent(true);

    expect(extractContentMock).toHaveBeenCalledWith(
      COMPONENT_PATH,
      'react-intlayer',
      expect.objectContaining({ declarationOnly: false })
    );
  });

  it('compiles a TanStack Router split module under the plain file path', async () => {
    await transformComponent(true, `${COMPONENT_PATH}?tsr-split=component`);

    expect(extractContentMock).toHaveBeenCalledWith(
      COMPONENT_PATH,
      'react-intlayer',
      expect.objectContaining({ declarationOnly: true })
    );
  });

  it('returns the source map of the transformed code', async () => {
    const sourceMap = { version: 3, sources: ['Home.tsx'], mappings: 'AAAA' };
    extractContentMock.mockResolvedValue({
      transformedCode: 'transformed',
      extractedContentMap: {},
      createSourceMap: () => sourceMap,
    });
    const { transform } = await setupCompiler();

    await expect(transform('source', COMPONENT_PATH)).resolves.toEqual({
      code: 'transformed',
      map: sourceMap,
    });
  });

  it('skips asset and framework sub-block modules', async () => {
    await transformComponent(false, `${COMPONENT_PATH}?raw`);

    expect(extractContentMock).not.toHaveBeenCalled();
  });
});

describe('intlayerCompiler dictionary persistence', () => {
  beforeEach(() => {
    extractContentMock.mockReset();
    writeExtractedContentMock.mockReset();
    buildDictionaryMock.mockReset();
    buildDictionaryMock.mockResolvedValue(undefined);
    getUnmergedDictionariesMock.mockReset();
    getUnmergedDictionariesMock.mockReturnValue({});
  });

  it('builds the dictionaries of concurrent transforms in one call', async () => {
    extractOneDictionaryPerFile();
    writeEveryDictionary();
    const { transform } = await setupCompiler({ isDev: false });

    await Promise.all([
      transform('', COMPONENT_PATH),
      transform('', OTHER_COMPONENT_PATH),
    ]);

    expect(buildDictionaryMock).toHaveBeenCalledTimes(1);
    const [builtDictionaries] = buildDictionaryMock.mock.calls[0] as [
      Dictionary[],
    ];
    expect(builtDictionaries.map(({ key }) => key).sort()).toEqual([
      'about',
      'home',
    ]);
  });

  it('skips the build of an up-to-date declaration', async () => {
    extractOneDictionaryPerFile();
    writeExtractedContentMock.mockResolvedValue({
      absolutePath: '/app/home.content.json',
      dictionaryToBuild: null,
      movedDictionaries: [],
    });
    const { transform } = await setupCompiler({ isDev: false });

    await transform('', COMPONENT_PATH);

    expect(writeExtractedContentMock).toHaveBeenCalledTimes(1);
    expect(buildDictionaryMock).not.toHaveBeenCalled();
  });

  it('writes the same extracted content once per key', async () => {
    extractOneDictionaryPerFile();
    writeEveryDictionary();
    const { transform } = await setupCompiler({ isDev: false });

    // Client and SSR environments, then a code-split virtual module
    await Promise.all([
      transform('', COMPONENT_PATH),
      transform('', COMPONENT_PATH),
    ]);
    await transform('', `${COMPONENT_PATH}?tsr-split=component`);

    expect(writeExtractedContentMock).toHaveBeenCalledTimes(1);
    expect(buildDictionaryMock).toHaveBeenCalledTimes(1);
  });

  it('rewrites a key whose extracted content changed', async () => {
    let title = 'First';
    extractOneDictionaryPerFile(() => ({ title }));
    writeEveryDictionary();
    const { transform } = await setupCompiler();

    await transform('', COMPONENT_PATH);
    title = 'Second';
    await transform('', COMPONENT_PATH);

    expect(writeExtractedContentMock).toHaveBeenCalledTimes(2);
    expect(writeExtractedContentMock.mock.calls[1]?.[0]).toEqual({
      title: 'Second',
    });
  });

  it('returns the code only once its dictionary is built', async () => {
    extractOneDictionaryPerFile();
    writeEveryDictionary();
    let finishBuild: () => void = () => undefined;
    buildDictionaryMock.mockReturnValue(
      new Promise<void>((resolve) => {
        finishBuild = resolve;
      })
    );
    const { transform } = await setupCompiler({ isDev: false });

    let isTransformDone = false;
    const transformPromise = transform('', COMPONENT_PATH).then(() => {
      isTransformDone = true;
    });

    await vi.waitFor(() => expect(buildDictionaryMock).toHaveBeenCalled());
    expect(isTransformDone).toBe(false);

    finishBuild();
    await transformPromise;
    expect(isTransformDone).toBe(true);
  });

  it('loads the unmerged dictionaries once per build and skips the formatter', async () => {
    extractOneDictionaryPerFile();
    writeEveryDictionary();
    const unmergedDictionaries = { home: [] };
    getUnmergedDictionariesMock.mockReturnValue(unmergedDictionaries);
    const { transform } = await setupCompiler({ isDev: false });

    await transform('', COMPONENT_PATH);
    await transform('', OTHER_COMPONENT_PATH);

    expect(getUnmergedDictionariesMock).toHaveBeenCalledTimes(1);
    expect(writeExtractedContentMock).toHaveBeenCalledWith(
      expect.anything(),
      'home',
      COMPONENT_PATH,
      expect.anything(),
      { skipFormat: true, unmergedDictionaries }
    );
    expect(extractContentMock).toHaveBeenCalledWith(
      COMPONENT_PATH,
      'react-intlayer',
      expect.objectContaining({ unmergedDictionaries })
    );
  });

  it('reads fresh dictionaries and formats in dev', async () => {
    extractOneDictionaryPerFile();
    writeEveryDictionary();
    const { transform } = await setupCompiler();

    await transform('', COMPONENT_PATH);

    expect(getUnmergedDictionariesMock).not.toHaveBeenCalled();
    expect(writeExtractedContentMock).toHaveBeenCalledWith(
      expect.anything(),
      'home',
      COMPONENT_PATH,
      expect.anything(),
      { skipFormat: false, unmergedDictionaries: undefined }
    );
  });
});

describe('getCompilableModule', () => {
  it('keeps plain ids as they are', () => {
    expect(getCompilableModule('/app/Home.tsx')).toEqual({
      filePath: '/app/Home.tsx',
      isVirtualModule: false,
    });
  });

  it('strips the query of code-split route modules', () => {
    expect(
      getCompilableModule('/app/routes/index.tsx?tsr-split=component')
    ).toEqual({ filePath: '/app/routes/index.tsx', isVirtualModule: true });
    expect(getCompilableModule('/app/routes/index.tsx?tsr-shared=1')).toEqual({
      filePath: '/app/routes/index.tsx',
      isVirtualModule: true,
    });
  });

  it.each([
    '/app/Home.tsx?raw',
    '/app/Home.tsx?url',
    '/app/Home.tsx?worker&inline',
    '/app/Home.tsx?import',
    '/app/App.vue?vue&type=script&setup=true&lang.ts',
    '/app/App.svelte?svelte&type=style&lang.css',
    '/app/Page.astro?astro&type=script&index=0&lang.ts',
  ])('skips %s', (moduleId) => {
    expect(getCompilableModule(moduleId)).toBeUndefined();
  });
});
