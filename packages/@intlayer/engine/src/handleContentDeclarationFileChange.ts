import { existsSync, statSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { getAppLogger } from '@intlayer/config/logger';
import { hasDeclarationExtension, normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { buildDictionary } from './buildIntlayerDictionary/buildIntlayerDictionary';
import { groupDictionariesByKey } from './buildIntlayerDictionary/writeUnmergedDictionary';
import { runAfterBuild } from './catalog/runAfterBuild';
import { createDictionaryEntryPoint } from './createDictionaryEntryPoint/createDictionaryEntryPoint';
import { createTypes } from './createType';
import { createModuleAugmentation } from './createType/createModuleAugmentation';
import { formatDictionaries } from './formatDictionary';
import { loadLocalDictionaries } from './loadDictionaries/loadLocalDictionaries';
import {
  getKeysPendingRemoval,
  removeDictionaryArtifacts,
} from './utils/dictionaryArtifacts';
import { formatPath } from './utils/formatter';
import { readDictionariesFromDisk } from './utils/readDictionariesFromDisk';

/**
 * Whether a dictionary of a message file is the one already built. The file
 * holds others, whose change does not concern it.
 */
const isStoredDictionary = (
  dictionary: Dictionary,
  storedDictionaries: Dictionary[]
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

/** Whether a file can hold a declaration: it exists and is not empty. */
const hasFileContent = (filePath: string): boolean =>
  (statSync(filePath, { throwIfNoEntry: false })?.size ?? 0) > 0;

/** Declarations of each key as last built, without the keys being removed. */
const readStoredDeclarations = (
  configuration: IntlayerConfig
): Map<string, Dictionary[]> => {
  const storedDeclarations = new Map(
    Object.entries(
      readDictionariesFromDisk<Record<string, Dictionary[]>>(
        configuration.system.unmergedDictionariesDir
      )
    )
  );

  for (const key of getKeysPendingRemoval(configuration)) {
    storedDeclarations.delete(key);
  }

  return storedDeclarations;
};

/**
 * Replaces the stored declarations of the changed files with the loaded ones.
 * A declaration keeps its place, which decides between equal priorities.
 */
const mergeDeclarations = (
  loadedDeclarations: Dictionary[],
  storedDeclarations: Dictionary[],
  isFromChangedFile: (dictionary: Dictionary) => boolean
): Dictionary[] => {
  const loadedById = new Map(
    loadedDeclarations.map((dictionary) => [dictionary.localId, dictionary])
  );
  const keptDeclarations = storedDeclarations.flatMap((dictionary) => {
    if (!isFromChangedFile(dictionary)) return [dictionary];

    const loadedDeclaration = loadedById.get(dictionary.localId);
    loadedById.delete(dictionary.localId);

    return loadedDeclaration ? [loadedDeclaration] : [];
  });

  return [...loadedById.values(), ...keptDeclarations];
};

/**
 * Brings the built dictionaries in line with a batch of content files that
 * were added, edited, moved or removed: a path that no longer exists drops the
 * declarations it held.
 *
 * Types, module augmentation, entry points and plugins run once for the whole
 * batch, however many files changed.
 *
 * @param filePaths - Absolute paths of the content files.
 * @param config - The resolved Intlayer configuration.
 */
export const handleContentDeclarationFilesChange = async (
  filePaths: string[],
  config: IntlayerConfig
) => {
  if (filePaths.length === 0) return;

  const { baseDir, dictionariesDir, mainDir, outputFormat } = config.system;
  const appLogger = getAppLogger(config);

  for (const filePath of filePaths) {
    appLogger(`Change detected: ${formatPath(filePath)}`, {
      isVerbose: true,
    });
  }

  // A file with a typo keeps the dictionaries it last built, so the
  // application keeps running until the file is fixed
  const unreadablePaths = new Set<string>();
  const loadedDictionaries = await formatDictionaries(
    await loadLocalDictionaries(filePaths.filter(hasFileContent), config, {
      onUnreadable: (filePath) => unreadablePaths.add(filePath),
    })
  );

  const changedPaths = new Set(
    filePaths
      .filter((filePath) => !unreadablePaths.has(filePath))
      .map((filePath) => normalizePath(relative(baseDir, filePath)))
  );
  const isFromChangedFile = ({ filePath }: Dictionary): boolean =>
    // Stored paths may predate POSIX normalization (Windows builds)
    changedPaths.has(normalizePath(filePath ?? ''));

  const loadedDeclarations = groupDictionariesByKey(loadedDictionaries);
  const storedDeclarations = readStoredDeclarations(config);
  const keysToCheck = new Set([
    ...Object.keys(loadedDeclarations),
    ...[...storedDeclarations]
      .filter(([, dictionaries]) => dictionaries.some(isFromChangedFile))
      .map(([key]) => key),
  ]);

  const removedKeys: string[] = [];
  const declarationsToBuild: Dictionary[] = [];

  for (const key of keysToCheck) {
    const loaded = loadedDeclarations[key] ?? [];
    const stored = storedDeclarations.get(key) ?? [];
    const declarations = mergeDeclarations(loaded, stored, isFromChangedFile);

    if (declarations.length === 0) {
      removedKeys.push(key);
      continue;
    }

    // Only the dictionaries of a message file that changed are rebuilt, so the
    // bundler only reloads their components
    const isUnchanged =
      declarations.length === stored.length &&
      loaded.every(
        (dictionary) =>
          !hasDeclarationExtension(
            dictionary.filePath ?? '',
            config.content?.rules
          ) && isStoredDictionary(dictionary, stored)
      );

    if (!isUnchanged) declarationsToBuild.push(...declarations);
  }

  const hasNewDictionaries = declarationsToBuild.some(
    ({ key }) =>
      !storedDeclarations.has(key) ||
      !existsSync(join(dictionariesDir, `${key}.json`))
  );

  const dictionariesOutput = await buildDictionary(
    declarationsToBuild,
    config,
    // Already completed with the other declarations of their keys
    { importOtherDictionaries: false }
  );

  await removeDictionaryArtifacts(removedKeys, config);

  // Rebuild Types first — types must be ready before anything triggers a bundler rebuild.
  // esbuild (used by Angular, Vite, etc.) only watches files in its JS bundle graph; it does
  // NOT watch .intlayer/types/*.ts (TypeScript-only files). Generating types here, before
  // updating the entry point, guarantees that when the entry point write below fires esbuild's
  // file watcher the types are already up-to-date.
  await createTypes(
    Object.values(dictionariesOutput.mergedDictionaries).map(
      ({ dictionary }) => dictionary
    ),
    config
  );
  appLogger('TypeScript types built', {
    isVerbose: true,
  });

  // Always regenerate the module augmentation so that structural changes to existing
  // dictionaries (new content keys, type changes) are reflected in intlayer.d.ts.
  await createModuleAugmentation(config);
  appLogger('Module augmentation built', {
    isVerbose: true,
  });

  // Only needed when the *list* of dictionaries changed (Add/Remove/Rename)
  if (removedKeys.length > 0 || hasNewDictionaries) {
    await createDictionaryEntryPoint(config);
    appLogger('Dictionary list built', {
      isVerbose: true,
    });
  }

  // Force-write the entry point files so esbuild detects a change and triggers a fresh rebuild
  // now that all types are ready. Without this, the only rebuild esbuild sees is the one
  // triggered by buildDictionary's JSON writes above — which races against type generation
  // and often runs before the new .intlayer/types/*.ts files are on disk.
  for (const extension of outputFormat) {
    const entryPointPath = join(mainDir, `dictionaries.${extension}`);

    if (existsSync(entryPointPath)) {
      const content = await readFile(entryPointPath, 'utf-8');
      await writeFile(entryPointPath, content);
    }
  }

  await runAfterBuild(dictionariesOutput, config);
};
