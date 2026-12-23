import type { Dictionary } from '@intlayer/types/dictionary';

/** Name of the CMS environment the extension syncs with first. */
const PRODUCTION_ENVIRONMENT_NAME = 'production';

/** Fields of a CMS environment needed to pick one. */
type EnvironmentReference = {
  id: string;
  name: string;
  isDefault: boolean;
};

/**
 * CMS environment the extension syncs with: the one named `production`, else
 * the project default.
 */
export const resolveTargetEnvironment = <
  Environment extends EnvironmentReference,
>(
  environments: Environment[] = []
): Environment | undefined =>
  environments.find(
    ({ name }) => name.toLowerCase() === PRODUCTION_ENVIRONMENT_NAME
  ) ?? environments.find(({ isDefault }) => isDefault);

/**
 * Whether a CMS dictionary is written to its local content file: only a
 * `hybrid` dictionary declared locally. Remote dictionaries live in the CMS
 * only and are never written to disk.
 *
 * @param isCommittedToRepository - The CMS commits `hybrid` dictionary edits
 * to the connected repository: they reach the workspace through git, so
 * pulling them would race that commit.
 */
export const shouldPullDictionary = (
  localDictionaries: Dictionary[] | undefined,
  isCommittedToRepository: boolean
): boolean =>
  !isCommittedToRepository &&
  Boolean(localDictionaries?.some(({ location }) => location === 'hybrid'));

/** Subject of the commit adding the synced dictionaries. */
export const SYNC_COMMIT_SUBJECT =
  'chore(intlayer): sync dictionaries from the CMS [skip ci]';

/**
 * Whether a `hybrid` dictionary is pulled into its content file: only when
 * the CMS edited it after the file's last commit. Older CMS content would
 * revert local commits not pushed to the CMS yet.
 *
 * @param remoteUpdatedAt - Last CMS update (ms), `undefined` when not on the CMS.
 * @param lastCommitTime - Last commit of the file (ms), `undefined` when never
 * committed.
 */
export const shouldPullHybridDictionary = (
  remoteUpdatedAt: number | undefined,
  lastCommitTime: number | undefined
): boolean =>
  remoteUpdatedAt !== undefined &&
  (lastCommitTime === undefined || remoteUpdatedAt > lastCommitTime);

/** Update time of the CMS dictionaries, by id. */
type RemoteUpdateTimestamps = Record<
  string,
  { key: string; updatedAt: number }
>;

/**
 * Last CMS update (ms) of each key: several dictionaries can share one.
 *
 * @param remoteUpdateTimestamps - Update times by dictionary id.
 */
export const getLastUpdateByKey = (
  remoteUpdateTimestamps: RemoteUpdateTimestamps | null | undefined
): Map<string, number> => {
  const lastUpdateByKey = new Map<string, number>();

  for (const { key, updatedAt } of Object.values(
    remoteUpdateTimestamps ?? {}
  )) {
    lastUpdateByKey.set(
      key,
      Math.max(updatedAt, lastUpdateByKey.get(key) ?? updatedAt)
    );
  }

  return lastUpdateByKey;
};

/**
 * Keys added or edited in the CMS between two reads of the update times.
 *
 * @param previousUpdateByKey - Update times read before.
 * @param lastUpdateByKey - Update times read now.
 */
export const getChangedDictionaryKeys = (
  previousUpdateByKey: Map<string, number>,
  lastUpdateByKey: Map<string, number>
): string[] =>
  [...lastUpdateByKey]
    .filter(([key, updatedAt]) => previousUpdateByKey.get(key) !== updatedAt)
    .map(([key]) => key);

/** Commit message listing the synced dictionary keys in its body. */
export const getSyncCommitMessage = (dictionaryKeys: string[]): string =>
  [
    SYNC_COMMIT_SUBJECT,
    '',
    ...[...dictionaryKeys].sort().map((dictionaryKey) => `- ${dictionaryKey}`),
  ].join('\n');
