import type {
  Dictionary,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';
import { getPathHash } from './getPathHash';

/**
 * Hash of a merged dictionary, ignoring its previous `revision`. One value per
 * dictionary, overwritten on change: never a history.
 *
 * @param dictionary - The merged dictionary or qualified group.
 * @returns A short base-36 hash.
 *
 * @example
 * getDictionaryRevision({ key: 'home', content: { title: 'Hello' } }); // 'k2x9…'
 */
export const getDictionaryRevision = (
  dictionary: Dictionary | QualifiedDictionaryGroup
): string => {
  const { revision: _previousRevision, ...hashedFields } = dictionary;

  return getPathHash(JSON.stringify(hashedFields));
};

/**
 * Adds the `revision` read by live sync, only when `liveContent.enabled` is
 * enabled: other builds keep their output unchanged.
 *
 * @param dictionary - The merged dictionary or qualified group.
 * @param isLiveSyncEnabled - `configuration.liveContent.enabled`.
 */
export const withDictionaryRevision = <
  T extends Dictionary | QualifiedDictionaryGroup,
>(
  dictionary: T,
  isLiveSyncEnabled: boolean | undefined
): T =>
  isLiveSyncEnabled
    ? { ...dictionary, revision: getDictionaryRevision(dictionary) }
    : dictionary;
