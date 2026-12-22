import { useCallback } from 'react';
import { setUrlHash, useUrlHash } from '#hooks/useUrlHash';

/**
 * Reads and writes the URL hash as the active section id. Writing replaces the
 * history entry (keeping the router's state) instead of pushing one, so tab
 * switches do not pile up in the back stack nor trigger a router reload.
 *
 * @param sectionIds - Valid section ids; anything else falls back to the first.
 */
export const useHashSection = <SectionId extends string>(
  sectionIds: readonly SectionId[]
): [SectionId | undefined, (sectionId: SectionId) => void] => {
  const hash = useUrlHash();

  const activeSectionId = sectionIds.includes(hash as SectionId)
    ? (hash as SectionId)
    : sectionIds[0];

  const setActiveSectionId = useCallback((sectionId: SectionId) => {
    setUrlHash(sectionId);
  }, []);

  return [activeSectionId, setActiveSectionId];
};
