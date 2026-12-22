import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { getAppLogger } from '@intlayer/config/logger';
import { hasDeclarationExtension, normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { buildDictionary } from './buildIntlayerDictionary/buildIntlayerDictionary';
import { runAfterBuild } from './catalog/runAfterBuild';
import { cleanRemovedContentDeclaration } from './cleanRemovedContentDeclaration';
import { createDictionaryEntryPoint } from './createDictionaryEntryPoint/createDictionaryEntryPoint';
import { getBuiltDictionariesPath } from './createDictionaryEntryPoint/getBuiltDictionariesPath';
import { createTypes } from './createType';
import { createModuleAugmentation } from './createType/createModuleAugmentation';
import { formatDictionaries } from './formatDictionary';
import { loadLocalDictionaries } from './loadDictionaries/loadLocalDictionaries';
import { formatPath } from './utils/formatter';
import { readDictionariesFromDisk } from './utils/readDictionariesFromDisk';

/**
 * Whether a dictionary of a message file is the one already built. The file
 * holds others, whose change does not concern it.
 */
const isStoredDictionary = (
  dictionary: Dictionary,
  storedDictionaries: Dictionary[] = []
): boolean => {
  const storedDictionary = storedDictionaries.find(
    ({ localId }) => localId === dictionary.localId
  );

  return (
    storedDictionary !== undefined &&
    isDeepStrictEqual(
      JSON.parse(JSON.stringify(dictionary.content)),
      storedDictionary.content
    )
  );
};

/**
 * Rebuilds the dictionaries declared in a batch of changed content declaration
 * files. Types, module augmentation, entry points and plugins run once for the
 * whole batch, however many files changed.
 */
export const handleContentDeclarationFilesChange = async (
  filePaths: string[],
  config: IntlayerConfig
) => {
  if (filePaths.length === 0) return;

  const appLogger = getAppLogger(config);

  for (const filePath of filePaths) {
    appLogger(`Change detected: ${formatPath(filePath)}`, {
      isVerbose: true,
    });
  }

  const allDictionariesPaths: string[] = await getBuiltDictionariesPath(config);

  const localeDictionaries = await formatDictionaries(
    await loadLocalDictionaries(filePaths, config)
  );

  // Only the dictionaries of a message file that changed are rebuilt, so the
  // bundler only reloads their components
  const catalogDictionaries = localeDictionaries.filter(
    ({ filePath }) =>
      !hasDeclarationExtension(filePath ?? '', config.content?.rules)
  );
  const storedDictionaries =
    catalogDictionaries.length > 0
      ? readDictionariesFromDisk<Record<string, Dictionary[]>>(
          config.system.unmergedDictionariesDir
        )
      : {};
  const unchangedDictionaries = new Set(
    catalogDictionaries.filter((dictionary) =>
      isStoredDictionary(dictionary, storedDictionaries[dictionary.key])
    )
  );
  const changedDictionaries = localeDictionaries.filter(
    (dictionary) => !unchangedDictionaries.has(dictionary)
  );

  const dictionariesOutput = await buildDictionary(changedDictionaries, config);
  const updatedDictionaries = Object.values(
    dictionariesOutput?.mergedDictionaries ?? {}
  );
  const updatedDictionariesPaths = updatedDictionaries.map(
    (dictionary) => dictionary.dictionaryPath
  );

  const excludeKeys: string[] = [];
  const keysLosingSource = new Set<string>();
  let hasRebuilt = false;

  // Sequential: each cleanup reads and rewrites the shared unmerged dictionaries
  for (const filePath of filePaths) {
    const relativeFilePath = normalizePath(
      relative(config.system.baseDir, filePath)
    );
    const fileKeys = localeDictionaries
      .filter(
        (dictionary) =>
          normalizePath(dictionary.filePath ?? '') === relativeFilePath
      )
      .map((dictionary) => dictionary.key);

    const cleanResult = await cleanRemovedContentDeclaration(
      filePath,
      fileKeys,
      config
    );

    excludeKeys.push(...cleanResult.excludeKeys);

    for (const localId of cleanResult.changedDictionariesLocalIds) {
      keysLosingSource.add(localId.split('::')[0]!);
    }
    hasRebuilt ||= cleanResult.hasRebuilt;
  }

  // A key removed from a file, but still declared in others, loses its content
  if (keysLosingSource.size > 0) {
    const remainingDictionaries = readDictionariesFromDisk<
      Record<string, Dictionary[]>
    >(config.system.unmergedDictionariesDir);
    const { mergedDictionaries } = await buildDictionary(
      [...keysLosingSource].flatMap((key) => remainingDictionaries[key] ?? []),
      config
    );

    updatedDictionaries.push(...Object.values(mergedDictionaries));
  }

  const hasNewDictionaries = updatedDictionariesPaths.some(
    (updatedDictionaryPath) =>
      !allDictionariesPaths.includes(updatedDictionaryPath)
  );

  // Rebuild Types first — types must be ready before anything triggers a bundler rebuild.
  // esbuild (used by Angular, Vite, etc.) only watches files in its JS bundle graph; it does
  // NOT watch .intlayer/types/*.ts (TypeScript-only files). Generating types here, before
  // updating the entry point, guarantees that when the entry point write below fires esbuild's
  // file watcher the types are already up-to-date.
  const dictionariesToBuild = updatedDictionaries.map(
    (dictionary) => dictionary.dictionary
  );

  await createTypes(dictionariesToBuild, config);
  appLogger('TypeScript types built', {
    isVerbose: true,
  });

  // Always regenerate the module augmentation so that structural changes to existing
  // dictionaries (new content keys, type changes) are reflected in intlayer.d.ts.
  await createModuleAugmentation(config);
  appLogger('Module augmentation built', {
    isVerbose: true,
  });

  // Rebuild Entry Point
  // Only needed when the *list* of dictionaries changed (Add/Remove/Rename).
  // Each cleanup only excluded its own keys, so the entry point is rebuilt
  // with the keys removed across the whole batch (unchanged files are skipped).
  if (hasRebuilt || hasNewDictionaries) {
    await createDictionaryEntryPoint(config, { excludeKeys });
    appLogger('Dictionary list built', {
      isVerbose: true,
    });
  }

  // Force-write the entry point files so esbuild detects a change and triggers a fresh rebuild
  // now that all types are ready. Without this, the only rebuild esbuild sees is the one
  // triggered by buildDictionary's JSON writes above — which races against type generation
  // and often runs before the new .intlayer/types/*.ts files are on disk.
  const { mainDir } = config.system;

  for (const extension of config.system.outputFormat) {
    const entryPointPath = join(mainDir, `dictionaries.${extension}`);

    if (existsSync(entryPointPath)) {
      const content = await readFile(entryPointPath, 'utf-8');
      await writeFile(entryPointPath, content);
    }
  }

  await runAfterBuild(dictionariesOutput, config);
};

/**
 * Rebuilds the dictionaries declared in a single changed content declaration
 * file.
 */
export const handleContentDeclarationFileChange = async (
  filePath: string,
  config: IntlayerConfig
) => await handleContentDeclarationFilesChange([filePath], config);
