import {
  camelCaseToKebabCase,
  kebabCaseToCamelCase,
} from '@intlayer/config/utils';
import { detectExportedComponentName } from '@intlayer/engine/cli';
import { getComponentDictionaryKey } from '@intlayer/engine/contentRules';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * File names set by routing conventions (Next.js `page.tsx`, SvelteKit
 * `+page.svelte`, Remix `_index.tsx`…): the folder names the component.
 */
const CONVENTIONAL_FILE_NAMES = new Set([
  'index',
  '_index',
  'page',
  'layout',
  'template',
  'loading',
  'error',
  'global-error',
  'not-found',
  'default',
  'route',
  '+page',
  '+layout',
  '+error',
  '$',
]);

/**
 * Route folders that name a parameter or a group rather than a page:
 * `[slug]`, `(marketing)`, `{-$locale}`, `$id`, `@modal`.
 */
const isRouteParameterSegment = (segment: string): boolean =>
  /^[[({$@]/.test(segment);

/** Kebab-case key made of letters, digits and dashes only. */
const toDictionaryKeyName = (name: string): string =>
  camelCaseToKebabCase(name)
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');

/** Name of a file without its extension, kept whole for a dot file. */
const getFileBaseName = (fileName: string): string => {
  const lastDotIndex = fileName.lastIndexOf('.');

  return lastDotIndex > 0 ? fileName.slice(0, lastDotIndex) : fileName;
};

/**
 * Closest folder that is not a route parameter or group, for a file whose
 * name is set by a convention (`index`, `page`, `+page`…).
 */
const getConventionalFolderName = (filePath: string): string | undefined => {
  const pathParts = filePath.split(/[\\/]/).filter(Boolean);
  const fileBaseName = getFileBaseName(pathParts.pop() ?? '');

  return CONVENTIONAL_FILE_NAMES.has(fileBaseName.toLowerCase())
    ? pathParts.reverse().find((segment) => !isRouteParameterSegment(segment))
    : undefined;
};

/**
 * Extracts a dictionary key from a file path. Conventional file names
 * (`index`, `page`, `+page`…) take the name of the closest folder that is
 * not a route parameter or group.
 *
 * Example: "src/components/MyComponent/index.tsx" -> "my-component"
 * Example: "app/[locale]/(marketing)/about/page.tsx" -> "about"
 */
export const extractDictionaryKeyFromPath = (filePath: string): string => {
  const fileBaseName = getFileBaseName(filePath.split(/[\\/]/).pop() ?? '');
  const baseName = getConventionalFolderName(filePath) ?? fileBaseName;

  return (
    toDictionaryKeyName(baseName) ||
    toDictionaryKeyName(fileBaseName) ||
    'content'
  );
};

/**
 * Name of a component: the one its file exports, else the one of its file, or
 * of its folder for a conventional file name.
 */
export const extractComponentName = (
  filePath: string,
  fileText: string
): string => {
  const exportedName = detectExportedComponentName(fileText);

  if (exportedName) return exportedName;

  if (!getConventionalFolderName(filePath)) {
    return getFileBaseName(filePath.split(/[\\/]/).pop() ?? '');
  }

  const camelCaseName = kebabCaseToCamelCase(
    extractDictionaryKeyFromPath(filePath)
  );

  return camelCaseName.charAt(0).toUpperCase() + camelCaseName.slice(1);
};

/**
 * Dictionary key of a component: named after it, or given by the `key` of its
 * content rule.
 *
 * @param configuration - Holds the content rules. Without it, the default key.
 */
export const extractDictionaryKey = (
  filePath: string,
  fileText: string,
  configuration?: IntlayerConfig
): string => {
  const exportedName = detectExportedComponentName(fileText);
  const defaultKey = exportedName
    ? toDictionaryKeyName(exportedName)
    : extractDictionaryKeyFromPath(filePath);

  return configuration
    ? getComponentDictionaryKey(
        defaultKey,
        filePath,
        extractComponentName(filePath, fileText),
        configuration
      )
    : defaultKey;
};
