import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import {
  dirname,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
} from 'node:path';
import { LOCATION } from '@intlayer/config/defaultValues';
import { type ESBuildPlugin, loadExternalFile } from '@intlayer/config/file';
import {
  cacheDisk,
  getPackageJsonPath,
  getProjectRequire,
  normalizePath,
  parallelize,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, DictionaryFormat } from '@intlayer/types/dictionary';
import { processContentDeclaration } from '../buildIntlayerDictionary/processContentDeclaration';
import { findRuleForContentFile } from '../contentRules/findContentRule';
import {
  type ResolvedContentRule,
  resolveContentRules,
} from '../contentRules/resolveContentRules';
import { filterInvalidDictionaries } from '../filterInvalidDictionaries';
import { writeFileIfChanged } from '../writeFileIfChanged';
import { getIntlayerBundle } from './getIntlayerBundle';
import type { DictionariesStatus } from './loadDictionaries';
import { loadMarkdownContentDeclaration } from './loadMarkdownContentDeclaration';
import { loadYamlContentDeclaration } from './loadYamlContentDeclaration';
import { logTypeScriptErrors } from './logTypeScriptErrors';

/** Message syntax the content rule of a `.content` file sets. */
const getRuleSyntax = (
  relativePath: string,
  rules: ResolvedContentRule[],
  baseDir: string
): DictionaryFormat | undefined => {
  const syntax = findRuleForContentFile(
    resolve(baseDir, relativePath),
    rules,
    baseDir
  )?.contentPath.syntax;

  return syntax === 'intlayer' ? undefined : syntax;
};

/**
 * Completes the declarations of local files with their location, format and
 * identifiers.
 *
 * @param rules - Content rules, whose `format` is the default of their files.
 */
export const formatLocalDictionaries = (
  dictionariesRecord: Record<string, Dictionary>,
  configuration: IntlayerConfig,
  rules: ResolvedContentRule[] = []
): Dictionary[] =>
  Object.entries(dictionariesRecord).map(([relativePath, dict]) => ({
    ...dict,
    location: dict.location ?? configuration.dictionary?.location ?? LOCATION,
    // `dictionary.format` is the default of the files that do not set theirs
    format:
      dict.format ??
      (rules.length > 0
        ? getRuleSyntax(relativePath, rules, configuration.system.baseDir)
        : undefined) ??
      configuration.dictionary?.format,
    localId: `${dict.key}::local::${relativePath}`,
    filePath: relativePath,
  }));

export const ensureIntlayerBundle = async (
  configuration: IntlayerConfig
): Promise<string> => {
  const { system } = configuration;

  const { set, isValid } = cacheDisk(configuration, ['intlayer-bundle'], {
    ttlMs: 1000 * 60 * 60 * 24 * 5, // 5 days
  });

  const filePath = join(system.cacheDir, 'intlayer-bundle.cjs');
  // A clean build may have emptied the directory since the cache was filled
  const hasIntlayerBundle = existsSync(filePath) && (await isValid());

  if (!hasIntlayerBundle) {
    const intlayerBundle = await getIntlayerBundle(configuration);
    // Absent from a project that was never built
    await mkdir(system.cacheDir, { recursive: true });
    // Atomic: another process may be loading declarations with it
    await writeFileIfChanged(filePath, intlayerBundle);
    await set('ok');
  }

  return filePath;
};

export type LoadContentDeclarationOptions = {
  logError?: boolean;
  /**
   * Called with the absolute path of each file that exports no declaration,
   * for instance because of a syntax error.
   */
  onUnreadable?: (filePath: string) => void;
  /**
   * Module `intlayer` resolves to in the declarations. Default: a bundle
   * written to the cache directory.
   */
  bundleFilePath?: string;
};

/** `intlayer` is aliased to its prebuilt bundle, `esbuild` to the host's. */
const ALWAYS_EXTERNAL = ['intlayer', 'esbuild'];

type PackageManifest = Partial<
  Record<
    | 'dependencies'
    | 'devDependencies'
    | 'optionalDependencies'
    | 'peerDependencies',
    Record<string, string>
  >
>;

/** Whether a package.json lists the package, whatever the kind of dependency. */
const isDeclaredDependency = (
  manifest: PackageManifest,
  packageName: string
): boolean =>
  [
    manifest.dependencies,
    manifest.devDependencies,
    manifest.optionalDependencies,
    manifest.peerDependencies,
  ].some((dependencies) => dependencies?.[packageName] !== undefined);

/** Files Node cannot load as is, e.g. the entry of an unbuilt workspace package. */
const SOURCE_FILE_REGEX = /\.(?:[cm]?tsx?|jsx)$/;

/**
 * Keeps the declared dependencies external, except those exposing TypeScript or
 * JSX sources: esbuild bundles them, each with the tsconfig of its own project.
 *
 * Dependencies are resolved from the importing file, as a linked package may be
 * the only one to have them installed. The built ones stay external so they
 * keep their own `__dirname`, environment and module instance.
 */
const externalizeBuiltDependencies: ESBuildPlugin = {
  name: 'intlayer-externalize-built-dependencies',
  setup: (build) => {
    // Bare imports only: neither relative nor absolute paths
    build.onResolve({ filter: /^[^./\\]/ }, async ({ path, resolveDir }) => {
      if (isAbsolute(path) || ALWAYS_EXTERNAL.includes(path)) {
        return undefined;
      }

      const packageName = path
        .split('/', path.startsWith('@') ? 2 : 1)
        .join('/');

      try {
        const { packageJsonPath } = getPackageJsonPath(resolveDir);
        // Not required: a long-lived process (VS Code) would keep a stale copy
        const manifest: PackageManifest = JSON.parse(
          await readFile(packageJsonPath, 'utf-8')
        );

        if (!isDeclaredDependency(manifest, packageName)) return undefined;

        const importerRequire = createRequire(join(resolveDir, 'importer.js'));
        const resolvedPath = importerRequire.resolve(path);

        return SOURCE_FILE_REGEX.test(resolvedPath)
          ? undefined
          : { path: resolvedPath, external: true };
      } catch {
        // A tsconfig alias or an import-only export: esbuild resolves it
        return undefined;
      }
    });
  },
};

export const loadContentDeclaration = async (
  path: string,
  configuration: IntlayerConfig,
  bundleFilePath?: string,
  options?: LoadContentDeclarationOptions
): Promise<Dictionary | undefined> => {
  if (extname(path) === '.md' || extname(path) === '.mdx') {
    return loadMarkdownContentDeclaration(path, configuration);
  }

  if (extname(path) === '.yaml' || extname(path) === '.yml') {
    return loadYamlContentDeclaration(path);
  }

  const { build, system } = configuration;

  const resolvedBundleFilePath =
    bundleFilePath ?? (await ensureIntlayerBundle(configuration));

  try {
    const dictionary = await loadExternalFile(path, {
      logError: options?.logError,
      projectRequire: build.require ?? getProjectRequire(system.baseDir),
      buildOptions: {
        plugins: [externalizeBuiltDependencies],
        packages: undefined, // It fixes the import of ESM packages in the content declaration
        external: ALWAYS_EXTERNAL,
        banner: {
          js: [
            `var __filename = ${JSON.stringify(path)};`,
            `var __dirname = ${JSON.stringify(dirname(path))};`,
            // Also set on the VM sandbox's globalThis for VM-internal code.
            // External modules (e.g. @intlayer/core's file()) run in the main
            // Node.js context and are handled by preloadGlobals below.
            `globalThis.INTLAYER_FILE_PATH = ${JSON.stringify(path)};`,
            `globalThis.INTLAYER_BASE_DIR = ${JSON.stringify(configuration.system.baseDir)};`,
          ].join('\n'),
        },
      },
      aliases: {
        intlayer: resolvedBundleFilePath,
      },
      // Temporarily expose these on the main Node.js globalThis so that external
      // modules required inside the VM (e.g. @intlayer/core's file() helper)
      // can resolve relative paths against the correct content declaration path.
      preloadGlobals: {
        INTLAYER_FILE_PATH: path,
        INTLAYER_BASE_DIR: configuration.system.baseDir,
      },
    });

    return dictionary;
  } catch (error) {
    console.error(`Error loading content declaration at ${path}:`, error);
    return undefined;
  }
};

export const loadContentDeclarations = async (
  contentDeclarationFilePath: string[],
  configuration: IntlayerConfig,
  onStatusUpdate?: (status: DictionariesStatus[]) => void,
  options?: LoadContentDeclarationOptions & {
    /** Load local files destined for the CMS only during a push. */
    remoteOnly?: boolean;
  }
): Promise<Dictionary[]> => {
  const { build, system } = configuration;

  // Check for TypeScript warnings before we build
  if (build.checkTypes) {
    logTypeScriptErrors(contentDeclarationFilePath, configuration).catch(
      (e) => {
        console.error('Error during TypeScript validation:', e);
      }
    );
  }

  const bundleFilePath =
    options?.bundleFilePath ?? (await ensureIntlayerBundle(configuration));

  try {
    const dictionariesPromises = contentDeclarationFilePath.map(
      async (path) => {
        // POSIX separators: `filePath` is shared with the CMS and other machines
        const relativePath = normalizePath(relative(system.baseDir, path));

        const dictionary = await loadContentDeclaration(
          path,
          configuration,
          bundleFilePath,
          options
        );

        if (!dictionary) options?.onUnreadable?.(path);

        return { relativePath, dictionary };
      }
    );

    const dictionariesArray = await Promise.all(dictionariesPromises);
    const dictionariesRecord = dictionariesArray.reduce(
      (acc, { relativePath, dictionary }) => {
        if (dictionary) {
          acc[relativePath] = dictionary;
        }
        return acc;
      },
      {} as Record<string, Dictionary>
    );

    const contentDeclarations: Dictionary[] = formatLocalDictionaries(
      dictionariesRecord,
      configuration,
      await resolveContentRules(configuration)
    ).filter((dictionary) =>
      options?.remoteOnly
        ? dictionary.location === 'remote'
        : dictionary.location !== 'remote'
    );

    const listFoundDictionaries = contentDeclarations.map((declaration) => ({
      dictionaryKey: declaration.key,
      localId: declaration.localId,
      type: 'local' as const,
      status: 'found' as const,
    }));

    onStatusUpdate?.(listFoundDictionaries);

    const processedDictionaries = await parallelize(
      contentDeclarations,
      async (contentDeclaration): Promise<Dictionary | undefined> => {
        if (!contentDeclaration) {
          return undefined;
        }

        onStatusUpdate?.([
          {
            dictionaryKey: contentDeclaration.key,
            localId: contentDeclaration.localId,
            type: 'local',
            status: 'building',
          },
        ]);

        const processedContentDeclaration = await processContentDeclaration(
          contentDeclaration as Dictionary,
          configuration
        );

        if (!processedContentDeclaration) {
          options?.onUnreadable?.(
            resolve(system.baseDir, contentDeclaration.filePath!)
          );
          return undefined;
        }

        onStatusUpdate?.([
          {
            dictionaryKey: processedContentDeclaration.key,
            localId: processedContentDeclaration.localId,
            type: 'local',
            status: 'built',
          },
        ]);

        return processedContentDeclaration;
      }
    );

    return filterInvalidDictionaries(processedDictionaries, configuration, {
      checkSchema: options?.remoteOnly ?? false,
    });
  } catch {
    console.error('Error loading content declarations');
  }

  return [];
};
