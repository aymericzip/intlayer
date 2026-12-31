import type { FlagAPI } from '@intlayer/backend-contract/flag';

/**
 * Why a flag cannot be deleted:
 * - `experiment`: a running experiment serves its arms through the flag;
 * - `declared`: the next configuration push would create it again.
 */
export type FlagDeletionLock = 'experiment' | 'declared';

/**
 * What prevents the deletion of a flag, `null` when it can be deleted.
 *
 * @param flag - Flag to check.
 */
export const getFlagDeletionLock = (
  flag: Pick<FlagAPI, 'kind' | 'isDeclared' | 'rules'>
): FlagDeletionLock | null => {
  if (flag.rules?.some((rule) => rule.kind === 'experiment')) {
    return 'experiment';
  }

  // Content flags are created in Studio, never in the configuration
  return flag.isDeclared && flag.kind !== 'content' ? 'declared' : null;
};
