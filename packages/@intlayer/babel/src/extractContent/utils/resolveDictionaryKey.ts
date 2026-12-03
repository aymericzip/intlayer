import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { assertPathWithin, normalizePath } from '@intlayer/config/utils';
import { getUnmergedDictionaries } from '@intlayer/dictionaries-entry/unmerged';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

/**
 * Returns the component path stored in `componentFilePath`: relative to the
 * project root, POSIX separators, so it is stable across machines.
 */
export const getComponentFilePath = (
  filePath: string,
  configuration: IntlayerConfig
): string =>
  normalizePath(relative(configuration.system.baseDir, resolve(filePath)));

/**
 * Whether the dictionaries already declared under a key were extracted from
 * this component. Dictionaries without `componentFilePath` (hand-written,
 * remote, or translations added afterwards) do not claim the key. When the
 * owners disagree, the default-locale (or multilingual) declarations decide:
 * a translation file left behind under an old key must not take the key from
 * the component that extracted it.
 */
const isOwnedByComponent = (
  dictionaries: Dictionary[],
  componentFilePath: string,
  defaultLocale: string | undefined
): boolean => {
  const ownedDictionaries = dictionaries.filter((dictionary) =>
    Boolean(dictionary.componentFilePath)
  );
  const sourceDictionaries = ownedDictionaries.filter(
    (dictionary) =>
      dictionary.locale === undefined || dictionary.locale === defaultLocale
  );
  const deciders =
    sourceDictionaries.length > 0 ? sourceDictionaries : ownedDictionaries;

  return (
    deciders.length > 0 &&
    deciders.every(
      (dictionary) => dictionary.componentFilePath === componentFilePath
    )
  );
};

/**
 * Key of a dictionary already extracted from this component, whatever its
 * name, so translations survive a change in how keys are derived.
 */
const findKeyOwnedByComponent = (
  dictionariesByKey: Record<string, unknown>,
  componentFilePath: string,
  defaultLocale: string | undefined,
  usedKeys: Set<string>,
  isCandidateKey: (key: string) => boolean
): string | undefined =>
  Object.keys(dictionariesByKey).find((key) => {
    const dictionaries = dictionariesByKey[key] as Dictionary[] | undefined;

    return (
      !usedKeys.has(key) &&
      isCandidateKey(key) &&
      Array.isArray(dictionaries) &&
      isOwnedByComponent(dictionaries, componentFilePath, defaultLocale)
    );
  });

/**
 * Resolves a unique dictionary key, checking for existing dictionaries and files.
 * A key already used by a dictionary extracted from the same component is
 * reused, so the key stays stable when the component is not rewritten.
 *
 * @param isCandidateKey - Which keys the component already owns may be
 *   reused. A component owns up to two dictionaries (its own and its
 *   module-scope one), so each resolution only reclaims its own kind.
 */
export const resolveDictionaryKey = (
  initialKey: string,
  filePath: string,
  configuration: IntlayerConfig,
  unmergedDictionaries?: Record<string, unknown>,
  usedKeys: Set<string> = new Set(),
  isCandidateKey: (key: string) => boolean = () => true
): string => {
  const dicts =
    unmergedDictionaries ?? getUnmergedDictionaries(configuration) ?? {};

  const { fileExtensions } = configuration.content;
  const componentFilePath = getComponentFilePath(filePath, configuration);
  const defaultLocale = configuration.internationalization?.defaultLocale;

  const ownedKey = findKeyOwnedByComponent(
    dicts,
    componentFilePath,
    defaultLocale,
    usedKeys,
    isCandidateKey
  );

  if (ownedKey) return ownedKey;

  const dirName = dirname(filePath);
  const firstExtension = fileExtensions[0] ?? '.ts';
  const extension = firstExtension.startsWith('.')
    ? firstExtension
    : `.${firstExtension}`;

  let index = 0;

  while (index < 100) {
    const keyToTest = index === 0 ? initialKey : `${initialKey}${index}`;
    const dictionaries = dicts[keyToTest] as Dictionary[] | undefined;
    const contentFilePath = join(dirName, `${keyToTest}${extension}`);

    assertPathWithin(resolve(contentFilePath), dirName);

    const isKeyUsed = usedKeys.has(keyToTest);
    const hasDictionaries = dictionaries && dictionaries.length > 0;

    if (
      !isKeyUsed &&
      hasDictionaries &&
      isOwnedByComponent(dictionaries, componentFilePath, defaultLocale)
    ) {
      return keyToTest;
    }

    const fileExists = existsSync(contentFilePath);

    if (!isKeyUsed && !hasDictionaries && !fileExists) {
      return keyToTest;
    }
    index++;
  }

  return initialKey;
};
