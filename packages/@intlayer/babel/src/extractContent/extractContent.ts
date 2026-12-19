import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as ANSIColors from '@intlayer/config/colors';
import {
  ATTRIBUTES_TO_EXTRACT,
  getExtractionIgnoreDirectives,
  isTranslatableAttribute,
  shouldExtract,
} from '@intlayer/config/extract';
import { colorize, colorizePath, getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { getProjectRequire } from '@intlayer/config/utils';
import { runFormatCommand } from '@intlayer/engine/cli';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { SourceMap } from 'magic-string';
import type { AngularTemplateCompiler } from './angular/angularTemplate';
import {
  hasAngularClass,
  processAngularFile,
} from './angular/processAngularFile';
import type { SourceSelection } from './babelProcessor';
import {
  type CompilerCacheInput,
  isCompilerCacheEnabled,
  readCompilerCache,
  writeCompilerCache,
} from './compilerCache';
import { writeContentHelper } from './contentWriter';
import { processTsxFile } from './processTsxFile';
import {
  extractDictionaryKeyFromPath,
  getStableContentKeys,
  type PackageName,
  resolveDictionaryKey,
} from './utils';
import { extractDictionaryKey } from './utils/extractDictionaryKey';
import { generateKey } from './utils/generateKey';

export type ExtractIntlayerOptions = {
  configOptions?: GetConfigurationOptions;
  codeOnly?: boolean;
  declarationOnly?: boolean;
  unmergedDictionaries?: Record<string, unknown>;
  configuration?: IntlayerConfig;
  code?: string;
  /**
   * Extract only the strings overlapping this offset range (JS/TS files).
   * The content is merged into the existing dictionary, never pruned.
   */
  selection?: SourceSelection;
  /**
   * Reuse the stored extraction of an unchanged source (`compiler.cache`).
   * A cache hit skips `onExtract`: its dictionaries are already on disk.
   * Ignored when the component is saved or a selection is extracted.
   */
  cache?: boolean;
  onExtract?: (result: {
    key: string;
    content: Record<string, string>;
    filePath: string;
  }) => void | Promise<void>;
};

type ExternalCompilerResult = {
  extractedContent: Record<string, string>;
  code: string;
  map?: SourceMap;
  /** Absent from the compilers released before it was added. */
  dictionaryKey?: string;
};

type ExternalCompilerOptions = {
  generateKey: typeof generateKey;
  shouldExtract: typeof shouldExtract;
  attributesToExtract: readonly string[];
  isTranslatableAttribute: (
    elementName: string | undefined,
    attributeName: string,
    value: string
  ) => boolean;
  extractDictionaryKeyFromPath: typeof extractDictionaryKeyFromPath;
  getStableKeys: (
    dictionaryKey: string,
    content: Record<string, string>,
    reservedFields: ReadonlySet<string>
  ) => ReadonlyMap<string, string>;
};

/** Files handled by the Babel processor itself. */
const SCRIPT_EXTENSIONS = ['.tsx', '.jsx', '.ts', '.js', '.cjs', '.mjs'];

type VueCompiler = typeof import('vue-intlayer/compiler');
type SvelteCompiler = typeof import('svelte-intlayer/compiler');

// Module caches
let vueCompiler: VueCompiler | null = null;
let svelteCompiler: SvelteCompiler | null = null;
/** `@angular/compiler` of the project, `false` once it is known to be absent. */
let angularCompiler: AngularTemplateCompiler | false | undefined;

/**
 * Component file of an Angular template: `card.component.html` belongs to
 * `card.component.ts`, when that file names it in its `templateUrl`.
 */
const getAngularComponentPath = (templatePath: string): string | undefined => {
  const componentPath = join(
    dirname(templatePath),
    `${basename(templatePath, extname(templatePath))}.ts`
  );

  return existsSync(componentPath) &&
    readFileSync(componentPath, 'utf-8').includes(basename(templatePath))
    ? componentPath
    : undefined;
};

/** Whether a file goes through the Angular processor. */
const isAngularFile = (
  packageName: PackageName,
  filePath: string,
  fileText: string
): boolean =>
  packageName === 'angular-intlayer' &&
  (extname(filePath) === '.html' ||
    (['.ts', '.mts'].includes(extname(filePath)) && hasAngularClass(fileText)));

/** Loads `@angular/compiler` (ESM only) from the project. */
const loadAngularCompiler = async (baseDir: string): Promise<void> => {
  if (angularCompiler !== undefined) return;

  try {
    const compilerPath =
      getProjectRequire(baseDir).resolve('@angular/compiler');

    angularCompiler = (await import(
      pathToFileURL(compilerPath).href
    )) as AngularTemplateCompiler;
  } catch {
    angularCompiler = false;
  }
};

/** Same, where the runtime can `require()` an ES module. */
const loadAngularCompilerSync = (baseDir: string): void => {
  if (angularCompiler !== undefined) return;

  try {
    angularCompiler = getProjectRequire(baseDir)(
      '@angular/compiler'
    ) as AngularTemplateCompiler;
  } catch {
    angularCompiler = false;
  }
};

type InternalExtractResult = {
  extractedContentMap: Record<string, Record<string, string>> | null;
  transformedCode: string | null;
  /** Source map of `transformedCode`, when the processor can produce one. */
  createSourceMap?: () => SourceMap | null;
};

const formatCompilerResult = (
  componentKey: string,
  res?: ExternalCompilerResult
): InternalExtractResult | undefined => {
  if (!res) return undefined;

  return {
    extractedContentMap: {
      [res.dictionaryKey ?? componentKey]: res.extractedContent,
    },
    transformedCode: res.code,
    createSourceMap: () => res.map ?? null,
  };
};

type Dependencies = {
  vueCompiler: VueCompiler | null;
  svelteCompiler: SvelteCompiler | null;
  unmergedDictionaries: Record<string, unknown>;
  configuration: IntlayerConfig;
};

const processFileInternal = (
  filePath: string,
  packageName: PackageName,
  options: ExtractIntlayerOptions | undefined,
  dependencies: Dependencies,
  saveComponent: boolean,
  providedComponentKey?: string
): InternalExtractResult | undefined => {
  const fileText = options?.code ?? readFileSync(filePath, 'utf-8');

  // `// intlayer-ignore-file` keeps the whole file out of extraction.
  if (getExtractionIgnoreDirectives(fileText).isFileIgnored) return undefined;

  const componentKey =
    providedComponentKey ??
    extractDictionaryKey(
      filePath,
      fileText,
      dependencies.configuration.compiler.dictionaryKeyPrefix
    );
  const ext = extname(filePath);

  if (options?.selection && !SCRIPT_EXTENSIONS.includes(ext)) {
    throw new Error(
      `Extracting a selection is supported in ${SCRIPT_EXTENSIONS.join(', ')} files only.`
    );
  }

  const { vueCompiler, svelteCompiler, unmergedDictionaries, configuration } =
    dependencies;

  if (!options?.selection && isAngularFile(packageName, filePath, fileText)) {
    const componentPath =
      ext === '.html' ? getAngularComponentPath(filePath) : filePath;

    if (!componentPath) return undefined;

    const isTemplateGiven = componentPath !== filePath;
    const componentCode = isTemplateGiven
      ? readFileSync(componentPath, 'utf-8')
      : fileText;
    const result = processAngularFile({
      filePath: componentPath,
      code: componentCode,
      dictionaryKey: resolveDictionaryKey(
        isTemplateGiven
          ? extractDictionaryKey(
              componentPath,
              componentCode,
              configuration.compiler.dictionaryKeyPrefix
            )
          : componentKey,
        componentPath,
        configuration,
        unmergedDictionaries
      ),
      packageName,
      configuration,
      unmergedDictionaries,
      compiler: angularCompiler || undefined,
      save: saveComponent,
    });

    if (!result) return undefined;

    return {
      extractedContentMap: { [result.dictionaryKey]: result.extractedContent },
      // A template given alone is returned rewritten
      transformedCode: isTemplateGiven
        ? (result.templateFiles.find(({ path }) => path === filePath)?.code ??
          fileText)
        : result.code,
      createSourceMap: isTemplateGiven ? undefined : result.createSourceMap,
    };
  }

  const compilerCommonOptions: ExternalCompilerOptions = {
    generateKey,
    shouldExtract,
    attributesToExtract: [
      ...ATTRIBUTES_TO_EXTRACT,
      ...(configuration.compiler?.extractAttributes ?? []),
    ],
    isTranslatableAttribute: (elementName, attributeName, value) =>
      isTranslatableAttribute(elementName, attributeName, value, {
        attributes: configuration.compiler?.extractAttributes,
        componentProps: configuration.compiler?.extractComponentProps,
      }),
    extractDictionaryKeyFromPath,
    getStableKeys: (dictionaryKey, content, reservedFields) =>
      getStableContentKeys(
        content,
        [unmergedDictionaries[dictionaryKey] ?? []].flat() as Dictionary[],
        configuration.internationalization?.defaultLocale,
        reservedFields
      ),
  };

  /** Key of a Vue or Svelte component, unique among the dictionaries. */
  const getComponentDictionaryKey = (): string =>
    resolveDictionaryKey(
      componentKey,
      filePath,
      configuration,
      unmergedDictionaries
    );

  if (ext === '.vue') {
    if (!vueCompiler) {
      throw new Error(
        `Please install ${colorizePath('vue-intlayer', ANSIColors.YELLOW)} to process Vue files.`
      );
    }

    const res = vueCompiler.processVueFile(
      filePath,
      getComponentDictionaryKey(),
      packageName,
      compilerCommonOptions,
      saveComponent,
      fileText
    );

    if (res) {
      return formatCompilerResult(componentKey, res);
    }
  }

  if (ext === '.svelte') {
    if (!svelteCompiler) {
      throw new Error(
        `Please install ${colorizePath('svelte-intlayer', ANSIColors.YELLOW)} to process Svelte files.`
      );
    }

    const res = svelteCompiler.processSvelteFile(
      filePath,
      getComponentDictionaryKey(),
      packageName,
      compilerCommonOptions,
      saveComponent,
      fileText
    );

    if (res) {
      return formatCompilerResult(componentKey, res);
    }
  }

  if (ext === '.astro') {
    const frontmatterMatch = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fileText);
    let fakeTsxCode = fileText;
    let hasFrontmatter = false;

    if (frontmatterMatch) {
      hasFrontmatter = true;
      const matchStart = frontmatterMatch.index;
      const matchEnd = matchStart + frontmatterMatch[0].length;

      const before = fileText.substring(0, matchStart);
      const matchText = frontmatterMatch[0];
      const after = fileText.substring(matchEnd);

      const newMatchText = matchText
        .replace(/^---/, '///')
        .replace(/---$/, '///');
      fakeTsxCode = before + newMatchText + after;
    } else {
      // Add empty frontmatter with a dummy statement so imports get injected properly
      fakeTsxCode = `///\n;\n///\n${fileText}`;
    }

    const result = processTsxFile(
      filePath,
      componentKey,
      packageName,
      configuration,
      false, // don't let processTsxFile write — we reconstruct the full file below
      unmergedDictionaries,
      fakeTsxCode
    );

    if (!result) return undefined;

    let modifiedFullCode = result.modifiedCode
      .replace(/^\s*\/\/\//, '---')
      .replace(/\n\/\/\//, '\n---');

    if (!hasFrontmatter) {
      modifiedFullCode = modifiedFullCode.replace(/\n;\n---\n/, '\n---\n');
    }

    if (saveComponent) {
      writeFileSync(filePath, modifiedFullCode);
      runFormatCommand(filePath, configuration);
    }

    return {
      extractedContentMap: result.extractedContent,
      transformedCode: modifiedFullCode,
    };
  }

  if (SCRIPT_EXTENSIONS.includes(ext)) {
    const result = processTsxFile(
      filePath,
      componentKey,
      packageName,
      configuration,
      saveComponent,
      unmergedDictionaries,
      fileText,
      options?.selection
    );

    if (result) {
      return {
        extractedContentMap: result.extractedContent,
        transformedCode: result.modifiedCode,
        createSourceMap: result.createSourceMap,
      };
    }
  }

  return undefined;
};

const handleExtractionSideEffects = async (
  extractedContentMap: Record<string, Record<string, string>>,
  filePath: string,
  options: ExtractIntlayerOptions | undefined,
  {
    configuration,
    baseDir,
    appLogger,
  }: {
    configuration: IntlayerConfig;
    baseDir: string;
    appLogger: ReturnType<typeof getAppLogger>;
  },
  saveComponent: boolean
) => {
  if (options?.onExtract) {
    for (const [key, content] of Object.entries(extractedContentMap)) {
      await options.onExtract({ key, content, filePath });
    }
  }

  const writeContent = !options?.codeOnly && !options?.onExtract;

  if (writeContent) {
    for (const [key, content] of Object.entries(extractedContentMap)) {
      const contentFilePath = await writeContentHelper(
        content,
        key,
        filePath,
        configuration,
        !options?.selection
      );

      const relativeContentFilePath = relative(baseDir, contentFilePath);
      appLogger(
        `${colorize('Compiler:', ANSIColors.GREY_DARK)} Created content file: ${colorizePath(relativeContentFilePath)}`
      );
    }
  }

  if (saveComponent) {
    runFormatCommand(filePath, configuration);

    appLogger(
      `${colorize('Compiler:', ANSIColors.GREY_DARK)} Updated component: ${colorizePath(relative(baseDir, filePath))}`
    );
  }
};

type ExtractResult = {
  transformedCode: string | null;
  extractedContentMap: Record<string, Record<string, string>>;
  /**
   * Builds the source map of `transformedCode` (JS/TS files). Absent or
   * returning `null` when no map can be produced.
   */
  createSourceMap?: () => SourceMap | null;
};

type ExtractContext = {
  configuration: IntlayerConfig;
  appLogger: ReturnType<typeof getAppLogger>;
  baseDir: string;
  unmergedDictionaries: Record<string, unknown>;
  saveComponent: boolean;
  componentExtension: string;
};

const buildContext = (
  filePath: string,
  options: ExtractIntlayerOptions | undefined
): ExtractContext => {
  const configuration =
    options?.configuration ?? getConfiguration(options?.configOptions);
  const appLogger = getAppLogger(configuration);
  const { baseDir } = configuration.system;
  const unmergedDictionaries =
    options?.unmergedDictionaries ??
    getUnmergedDictionaries(configuration) ??
    {};
  const saveComponent = !options?.declarationOnly;
  const componentExtension = extname(filePath);

  return {
    configuration,
    appLogger,
    baseDir,
    unmergedDictionaries,
    saveComponent,
    componentExtension,
  };
};

/** Cache input of a call whose extraction may be reused, if any. */
const getCacheInput = (
  filePath: string,
  packageName: PackageName,
  fileText: string,
  options: ExtractIntlayerOptions | undefined,
  { configuration, saveComponent }: ExtractContext
): CompilerCacheInput | undefined =>
  options?.cache &&
  !saveComponent &&
  !options.selection &&
  isCompilerCacheEnabled(configuration)
    ? { filePath, code: fileText, packageName, configuration }
    : undefined;

/**
 * Returns the stored extraction of an unchanged source: `null` when the
 * file had nothing to extract, `undefined` on a cache miss.
 */
const readCachedExtraction = (
  cacheInput: CompilerCacheInput | undefined,
  { appLogger, baseDir }: ExtractContext
): ExtractResult | null | undefined => {
  if (!cacheInput) return undefined;

  const cachedExtraction = readCompilerCache(cacheInput);

  if (!cachedExtraction) return undefined;

  appLogger(
    `${colorize('Compiler:', ANSIColors.GREY_DARK)} Reused cached extraction of ${colorizePath(relative(baseDir, cacheInput.filePath))}`,
    { isVerbose: true }
  );

  const hasNothingExtracted =
    cachedExtraction.transformedCode === null &&
    Object.keys(cachedExtraction.extractedContentMap).length === 0;

  return hasNothingExtracted ? null : cachedExtraction;
};

/**
 * Stores an extraction for the next build. The source map is built once and
 * shared with the caller.
 */
const cacheExtraction = (
  cacheInput: CompilerCacheInput | undefined,
  result: ExtractResult | undefined
): ExtractResult | undefined => {
  if (!cacheInput) return result;

  if (!result) {
    writeCompilerCache(cacheInput, {
      transformedCode: null,
      extractedContentMap: {},
    });

    return result;
  }

  const sourceMap = result.createSourceMap?.() ?? null;
  const resultWithSourceMap: ExtractResult = {
    ...result,
    createSourceMap: () => sourceMap,
  };

  writeCompilerCache(cacheInput, resultWithSourceMap);

  return resultWithSourceMap;
};

export const extractContent = async (
  filePath: string,
  packageName: PackageName,
  options?: ExtractIntlayerOptions
): Promise<ExtractResult | undefined> => {
  const context = buildContext(filePath, options);
  const {
    configuration,
    appLogger,
    baseDir,
    unmergedDictionaries,
    saveComponent,
    componentExtension,
  } = context;

  const fileText = options?.code ?? readFileSync(filePath, 'utf-8');
  const cacheInput = getCacheInput(
    filePath,
    packageName,
    fileText,
    options,
    context
  );
  const cachedExtraction = readCachedExtraction(cacheInput, context);

  if (cachedExtraction !== undefined) return cachedExtraction ?? undefined;

  if (componentExtension === '.vue' && !vueCompiler) {
    try {
      vueCompiler = await import('vue-intlayer/compiler');
    } catch {
      appLogger(
        `${colorize('Compiler:', ANSIColors.GREY_DARK)} Install ${colorizePath('vue-intlayer', ANSIColors.YELLOW)} to process Vue files.`
      );
    }
  }

  if (isAngularFile(packageName, filePath, fileText))
    await loadAngularCompiler(baseDir);

  if (componentExtension === '.svelte' && !svelteCompiler) {
    try {
      svelteCompiler = await import('svelte-intlayer/compiler');
    } catch {
      appLogger(
        `${colorize('Compiler:', ANSIColors.GREY_DARK)} Install ${colorizePath('svelte-intlayer', ANSIColors.YELLOW)} to process Svelte files.`
      );
    }
  }

  const dictionaryKey = extractDictionaryKey(
    filePath,
    fileText,
    configuration.compiler.dictionaryKeyPrefix
  );

  const result = processFileInternal(
    filePath,
    packageName,
    { ...options, code: fileText },
    { vueCompiler, svelteCompiler, unmergedDictionaries, configuration },
    saveComponent,
    dictionaryKey
  );

  if (!result?.extractedContentMap) {
    appLogger(
      `${colorize('Compiler:', ANSIColors.GREY_DARK)} No extractable text found in ${colorizePath(relative(baseDir, filePath))}`,
      { isVerbose: true }
    );
    return cacheExtraction(cacheInput, undefined);
  }

  await handleExtractionSideEffects(
    result.extractedContentMap,
    filePath,
    options,
    { configuration, baseDir, appLogger },
    saveComponent
  );

  // Stored once the dictionaries are written, so their state is fingerprinted
  return cacheExtraction(cacheInput, {
    transformedCode: result.transformedCode,
    extractedContentMap: result.extractedContentMap,
    createSourceMap: result.createSourceMap,
  });
};

/**
 * Synchronous variant of `extractContent` — used by the Babel plugin which
 * runs in a sync transform context (e.g. Next.js / Webpack).
 *
 * Differences from `extractContent`:
 * - Loads external compilers (Vue, Svelte) via `require()` instead of `import()`
 * - Fires `onExtract` callbacks as fire-and-forget (cannot await in sync context)
 * - Does NOT write dictionary files or run the code formatter; callers that
 *   need persistence should supply an `onExtract` callback
 */
export const extractContentSync = (
  filePath: string,
  packageName: PackageName,
  options?: ExtractIntlayerOptions
): ExtractResult | undefined => {
  const context = buildContext(filePath, options);
  const {
    configuration,
    appLogger,
    baseDir,
    unmergedDictionaries,
    saveComponent,
    componentExtension,
  } = context;

  const fileText = options?.code ?? readFileSync(filePath, 'utf-8');
  const cacheInput = getCacheInput(
    filePath,
    packageName,
    fileText,
    options,
    context
  );
  const cachedExtraction = readCachedExtraction(cacheInput, context);

  if (cachedExtraction !== undefined) return cachedExtraction ?? undefined;

  const requireFn = getProjectRequire();

  if (isAngularFile(packageName, filePath, fileText))
    loadAngularCompilerSync(baseDir);

  if (componentExtension === '.vue' && !vueCompiler) {
    try {
      vueCompiler = requireFn('vue-intlayer/compiler') as VueCompiler;
    } catch {
      appLogger(
        `${colorize('Compiler:', ANSIColors.GREY_DARK)} Install ${colorizePath('vue-intlayer', ANSIColors.YELLOW)} to process Vue files.`
      );
    }
  }

  if (componentExtension === '.svelte' && !svelteCompiler) {
    try {
      svelteCompiler = requireFn('svelte-intlayer/compiler') as SvelteCompiler;
    } catch {
      appLogger(
        `${colorize('Compiler:', ANSIColors.GREY_DARK)} Install ${colorizePath('svelte-intlayer', ANSIColors.YELLOW)} to process Svelte files.`
      );
    }
  }

  const result = processFileInternal(
    filePath,
    packageName,
    { ...options, code: fileText },
    { vueCompiler, svelteCompiler, unmergedDictionaries, configuration },
    saveComponent
  );

  if (!result?.extractedContentMap) {
    appLogger(
      `${colorize('Compiler:', ANSIColors.GREY_DARK)} No extractable text found in ${colorizePath(relative(baseDir, filePath))}`,
      { isVerbose: true }
    );
    return cacheExtraction(cacheInput, undefined);
  }

  const { extractedContentMap, transformedCode } = result;

  if (options?.onExtract) {
    for (const [key, content] of Object.entries(extractedContentMap)) {
      void options.onExtract({ key, content, filePath });
    }
  }

  // The writes above are not awaited: a dictionary still missing on disk
  // leaves the extraction uncached until the next build
  return cacheExtraction(cacheInput, {
    transformedCode,
    extractedContentMap,
    createSourceMap: result.createSourceMap,
  });
};
