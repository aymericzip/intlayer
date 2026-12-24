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

  return `Moved to \`${section}.${field}\` in v10. Run \`npx intlayer upgrade\` to update the configuration file.`;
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
  'Run `npx intlayer upgrade` to update the configuration file.';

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

/** Root sections renamed in v10. */
const RENAMED_SECTIONS = { cms: 'studio', liveSync: 'liveContent' } as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * Lists the v9 options a configuration file still holds.
 *
 * @param customConfiguration - Configuration as written by the user.
 * @returns Their paths and what replaces them, empty for a v10 configuration.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Refuses these projects.
 */
export const listV9ConfigurationKeys = (
  customConfiguration: unknown
): string[] => {
  if (!isRecord(customConfiguration)) return [];

  const { editor } = customConfiguration;

  const renamedSections = Object.entries(RENAMED_SECTIONS)
    .filter(([section]) => customConfiguration[section] !== undefined)
    .map(([section, name]) => `${section}: Renamed to \`${name}\` in v10.`);
  const movedEditorKeys = isRecord(editor)
    ? Object.keys(editor).filter(isMovedEditorKey)
    : [];
  const replacedKeys = (
    Object.keys(REPLACED_KEYS) as ReplacedKeySection[]
  ).flatMap((section) =>
    // `content` is a rule or a list of rules
    [customConfiguration[section]]
      .flat()
      .filter(isRecord)
      .flatMap((value) => Object.keys(value))
      .flatMap((key) => {
        const message = getReplacedKeyMessage(section, key);

        return message
          ? [`${section}.${key}: ${message.replace(MIGRATION_HINT, '').trim()}`]
          : [];
      })
  );

  return [
    ...renamedSections,
    ...movedEditorKeys.map(
      (key) =>
        `editor.${key}: Moved to \`${MOVED_EDITOR_KEYS[key].join('.')}\` in v10.`
    ),
    ...new Set(replacedKeys),
  ];
};

/**
 * v9 options of each built configuration, which no longer holds them. A global
 * symbol, because the CommonJS and ES module builds share the configurations.
 */
const V9_KEYS_BY_CONFIGURATION = Symbol.for('intlayer.v9KeysByConfiguration');

type V9KeysState = {
  [V9_KEYS_BY_CONFIGURATION]?: WeakMap<object, string[]>;
};

/** Remembers the v9 options of the file a configuration was built from. */
export const setV9ConfigurationKeys = (
  configuration: object,
  customConfiguration: unknown
): void => {
  const v9Keys = listV9ConfigurationKeys(customConfiguration);

  if (v9Keys.length === 0) return;

  const state = globalThis as V9KeysState;

  state[V9_KEYS_BY_CONFIGURATION] ??= new WeakMap();
  state[V9_KEYS_BY_CONFIGURATION].set(configuration, v9Keys);
};

/** v9 options of the file a configuration was built from. */
export const getV9ConfigurationKeys = (configuration: object): string[] =>
  (globalThis as V9KeysState)[V9_KEYS_BY_CONFIGURATION]?.get(configuration) ??
  [];
