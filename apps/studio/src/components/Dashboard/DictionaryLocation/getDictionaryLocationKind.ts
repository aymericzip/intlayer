import type { DictionaryLocation } from '@intlayer/types/dictionary';

/** Display kinds of a dictionary location. */
export type DictionaryLocationKind = 'local' | 'remote' | 'hybrid';

/**
 * Maps a dictionary location to its display kind. Unset and `plugin`
 * locations are shown as remote, matching the dictionary list.
 */
export const getDictionaryLocationKind = (
  location?: DictionaryLocation
): DictionaryLocationKind =>
  location === 'local' ? 'local' : location === 'hybrid' ? 'hybrid' : 'remote';
