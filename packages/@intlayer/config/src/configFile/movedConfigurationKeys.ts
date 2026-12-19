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
