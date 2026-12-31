import type { FlagAPI } from '@intlayer/backend-contract/flag';

/** Tabs of the flag list, in display order. */
export const FLAG_TABS = ['tables', 'dictionaries', 'other'] as const;

export type FlagTab = (typeof FLAG_TABS)[number];

/**
 * Tabs listing a flag: what its content drives, which can be both tables and
 * dictionaries, or `other` for the flags read by the code of the app.
 *
 * @param flag - Flag to sort.
 */
export const getFlagTabs = (
  flag: Pick<FlagAPI, 'kind' | 'content'>
): FlagTab[] => {
  if (flag.kind !== 'content') return ['other'];

  const tabs = (['tables', 'dictionaries'] as const).filter(
    (target) => (flag.content?.[target]?.length ?? 0) > 0
  );

  // A content flag can be left without any target
  return tabs.length > 0 ? tabs : ['other'];
};
