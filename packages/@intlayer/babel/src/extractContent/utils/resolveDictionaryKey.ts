import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import {
  assertPathWithin,
  getDeclarationSuffixes,
  normalizePath,
} from '@intlayer/config/utils';
import { getComponentRule, isCatalogRule } from '@intlayer/engine/contentRules';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

/** Formats of the declarations the compiler creates on its own. */
const NEW_FILE_FORMATS = ['.ts', '.js', '.json'];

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
 * Components the keys of the message files were given to, by project. These
 * files hold no metadata, so nothing else tells who extracted a key.
 */
const catalogKeyOwners = new Map<string, Map<string, string>>();

/**
 * Gives a key of a message file to a component.
 *
 * @throws When another component has it: both would share their messages.
 */
const claimCatalogKey = (
  key: string,
  componentFilePath: string,
  { system }: IntlayerConfig
): void => {
  const owners = catalogKeyOwners.get(system.baseDir) ?? new Map();
  const owner = owners.get(key);

  // The owner may have been renamed or deleted since
  if (
    owner &&
    owner !== componentFilePath &&
    existsSync(resolve(system.baseDir, owner))
  ) {
    throw new Error(
      `${owner} and ${componentFilePath} both give the dictionary \`${key}\`. Set the \`key\` of their content rule to tell them apart, such as \`key: ({ key, componentDirPath }) => …\`.`
    );
  }

  owners.set(key, componentFilePath);
  catalogKeyOwners.set(system.baseDir, owners);
};

/**
 * Resolves a unique dictionary key, checking for existing dictionaries and files.
 * A key already used by a dictionary extracted from the same component is
 * reused, so the key stays stable when the component is not rewritten.
 *
 * @param isCandidateKey - Which keys the component already owns may be
 *   reused. A component owns up to two dictionaries (its own and its
 *   module-scope one), so each resolution only reclaims its own kind.
 * @throws When two components give the same key to a message file.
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

  if (
    !usedKeys.has(initialKey) &&
    isCatalogRule(getComponentRule(filePath, configuration))
  ) {
    claimCatalogKey(initialKey, componentFilePath, configuration);

    return initialKey;
  }

  const dirName = dirname(filePath);
  const [declarationSuffix] = getDeclarationSuffixes(
    configuration.content?.rules
  );

  let index = 0;

  while (index < 100) {
    const keyToTest = index === 0 ? initialKey : `${initialKey}${index}`;
    const dictionaries = dicts[keyToTest] as Dictionary[] | undefined;
    const contentFilePath = join(dirName, keyToTest);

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

    if (
      !isKeyUsed &&
      !hasDictionaries &&
      !NEW_FILE_FORMATS.some((format) =>
        existsSync(`${contentFilePath}${declarationSuffix}${format}`)
      )
    ) {
      return keyToTest;
    }
    index++;
  }

  return initialKey;
};
