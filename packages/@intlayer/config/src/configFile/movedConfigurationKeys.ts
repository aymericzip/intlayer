/** Sections of the configuration the v9 `editor` keys moved to. */
export type MovedEditorKeySection = 'auth' | 'editor' | 'cms' | 'liveSync';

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
  cmsURL: ['cms', 'url'],
  backendURL: ['cms', 'backendURL'],
  dictionaryPriorityStrategy: ['cms', 'dictionaryPriorityStrategy'],
  liveSync: ['liveSync', 'enabled'],
  liveSyncURL: ['liveSync', 'url'],
  liveSyncPort: ['liveSync', 'port'],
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

const MIGRATION_HINT =
  'Run `npx intlayer config migrate` to update the configuration file.';

/**
 * v9 options of the `content`, `compiler` and `dictionary` sections that v10
 * replaces, and what replaces them.
 */
const REPLACED_KEYS = {
  content: {
    fileExtensions:
      'Removed in v10: every `.content` file extension is read by default.',
    contentDir:
      "Replaced by a content rule in v10: `content: [{ content: '/src/**/*.content.*' }]`.",
    codeDir: 'Moved to `build.codeDir` in v10.',
    excludedPath: 'Moved to `build.excludedPath` in v10.',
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
