import { usePersistedStore } from '@intlayer/design-system/hooks';
import { useEffect } from 'react';
import { setUrlHash, useUrlHash } from '#hooks/useUrlHash';

/**
 * `useHashSection` that remembers the last section shown: a visit without a
 * hash reopens it, while a valid hash (shared link, reload) always wins.
 *
 * @param storageKey - The `localStorage` key of the last section.
 * @param sectionIds - Valid section ids; anything else falls back to the first.
 */
export const usePersistedHashSection = <SectionId extends string>(
  storageKey: string,
  sectionIds: readonly SectionId[]
): [SectionId | undefined, (sectionId: SectionId) => void] => {
  const hash = useUrlHash();
  const [storedSectionId, setStoredSectionId] =
    usePersistedStore<string>(storageKey);

  const hashSectionId = sectionIds.find((sectionId) => sectionId === hash);

  useEffect(() => {
    if (hashSectionId) setStoredSectionId(hashSectionId);
  }, [hashSectionId, setStoredSectionId]);

  const activeSectionId =
    hashSectionId ??
    sectionIds.find((sectionId) => sectionId === storedSectionId) ??
    sectionIds[0];

  return [activeSectionId, setUrlHash];
};
