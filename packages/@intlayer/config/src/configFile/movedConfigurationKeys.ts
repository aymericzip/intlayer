import type { SystemDirectoryField } from '../defaultValues/system';

/** Sections of the configuration the v9 `editor` keys moved to. */
export type MovedEditorKeySection =
  | 'auth'
  | 'editor'
  | 'studio'
  | 'liveContent';

/** New location of a v9 `editor` key: section, then field. */
export type MovedEditorKeyTarget = readonly [MovedEditorKeySection, string];

/**
 * v9 `editor` keys and where they live since v10. The configuration schema
 * rejects them, and `intlayer config migrate` moves them.
 */
export const MOVED_EDITOR_KEYS = {
  applicationURL: ['auth', 'applicationURL'],
  clientId: ['auth', 'clientId'],
  clientSecret: ['auth', 'clientSecret'],
  editorURL: ['editor', 'url'],
  cmsURL: ['studio', 'url'],
  backendURL: ['studio', 'backendURL'],
  dictionaryPriorityStrategy: ['studio', 'dictionaryPriorityStrategy'],
  liveSync: ['liveContent', 'enabled'],
  liveSyncURL: ['liveContent', 'url'],
  liveSyncPort: ['liveContent', 'port'],
} as const satisfies Record<string, MovedEditorKeyTarget>;

/** A v9 `editor` key moved to another place in v10. */
export type MovedEditorKey = keyof typeof MOVED_EDITOR_KEYS;

/**
 * Narrows a key of the `editor` section to a v9 key moved in v10.
 *
 * @param key - Key found in the `editor` section.
 * @returns Whether the key moved.
 */
export const isMovedEditorKey = (key: string): key is MovedEditorKey =>
  Object.hasOwn(MOVED_EDITOR_KEYS, key);

/**
 * Message reported for a v9 `editor` key.
 *
 * @param key - The moved key.
 * @returns The message naming its new path and the migration command.
 */
export const getMovedEditorKeyMessage = (key: MovedEditorKey): string => {
  const [section, field] = MOVED_EDITOR_KEYS[key];

  return `Moved to \`${section}.${field}\` in v10. Run \`npx intlayer config migrate\` to update the configuration file.`;
};

/**
 * v9 `system` folders, each settable on its own. v10 derives them all from
 * `system.dir`.
 */
export const V9_SYSTEM_DIRECTORY_KEYS = [
  'moduleAugmentationDir',
  'unmergedDictionariesDir',
  'remoteDictionariesDir',
  'dictionariesDir',
  'dynamicDictionariesDir',
  'fetchDictionariesDir',
  'typesDir',
  'mainDir',
  'configDir',
  'cacheDir',
  'tempDir',
  'flagsDir',
] as const satisfies readonly SystemDirectoryField[];

const SYSTEM_DIR_MESSAGE =
  "Replaced by `system.dir` in v10 (default: '.intlayer'): every generated folder is derived from it.";

const MIGRATION_HINT =
  'Run `npx intlayer config migrate` to update the configuration file.';

/**
 * Options of the `content`, `compiler`, `dictionary`, `build` and `system`
 * sections that v10 replaces, and what replaces them.
 */
const REPLACED_KEYS = {
  content: {
    fileExtensions:
      'Removed in v10: every `.content` file extension is read by default.',
    contentDir:
      "Replaced by a content rule in v10: `content: [{ content: '/src/**/*.content.*' }]`.",
    codeDir:
      "Replaced by the `code` of a content rule in v10: `content: [{ code: '../../packages/design-system/src/**' }]`.",
    excludedPath:
      'Replaced by the `exclude` of a content rule in v10: `content: { exclude: [...] }`.',
    watch: 'Moved to `build.watch` in v10.',
    formatCommand: 'Moved to `build.formatCommand` in v10.',
  },
  compiler: {
    output:
      "Replaced by a content rule in v10: `content: [{ code: '**/*', content: … }]`.",
    noMetadata:
      'Removed in v10: metadata is written in `.content` files, and never in message files.',
    dictionaryKeyPrefix:
      'Replaced by the `key` of a content rule in v10: `` key: ({ key }) => `prefix-${key}` ``.',
    transformPattern: 'Replaced by `build.traversePattern` in v10.',
    excludePattern: 'Replaced by `build.traversePattern` in v10.',
  },
  dictionary: {
    fill: 'Replaced by the `fill` of a content rule in v10.',
  },
  build: {
    codeDir:
      "Replaced by the `code` of a content rule in v10: `content: [{ code: '../../packages/design-system/src/**' }]`.",
    excludedPath:
      'Replaced by the `exclude` of a content rule in v10: `content: { exclude: [...] }`.',
    outputFormat: 'Moved to `system.outputFormat` in v10.',
    importMode: 'Moved to `dictionary.importMode` in v10.',
  },
  system: {
    codeDir:
      "Replaced by the `code` of a content rule in v10: `content: [{ code: '../../packages/design-system/src/**' }]`.",
    excludedPath:
      'Replaced by the `exclude` of a content rule in v10: `content: { exclude: [...] }`.',
    ...Object.fromEntries(
      V9_SYSTEM_DIRECTORY_KEYS.map((key) => [key, SYSTEM_DIR_MESSAGE])
    ),
  },
} as const satisfies Record<string, Record<string, string>>;

/** Section of the configuration holding replaced v9 options. */
export type ReplacedKeySection = keyof typeof REPLACED_KEYS;

/**
 * Message reported for a v9 option replaced in v10.
 *
 * @param section - Section of the configuration holding the key.
 * @param key - Key found in the section.
 * @returns The message, or `undefined` when the key is not a replaced one.
 */
export const getReplacedKeyMessage = (
  section: ReplacedKeySection,
  key: string
): string | undefined => {
  const messages: Record<string, string> = REPLACED_KEYS[section];

  return Object.hasOwn(messages, key)
    ? `${messages[key]} ${MIGRATION_HINT}`
    : undefined;
};
