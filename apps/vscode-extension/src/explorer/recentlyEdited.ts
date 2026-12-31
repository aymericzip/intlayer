import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { relativeTime } from '@intlayer/core/formatters';
import type { DictionaryNode } from './dictionaryExplorer';

/** Dictionaries listed at most. */
const MAX_RECENT_DICTIONARIES = 20;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/** Units of an elapsed time, the longest first. */
const ELAPSED_UNITS = [
  { unit: 'year', duration: YEAR },
  { unit: 'month', duration: MONTH },
  { unit: 'day', duration: DAY },
  { unit: 'hour', duration: HOUR },
  { unit: 'minute', duration: MINUTE },
] as const;

type DictionaryFiles = Pick<DictionaryNode, 'projectDir' | 'filePaths'>;

export type RecentDictionary<Node extends DictionaryFiles> = {
  node: Node;
  /** Last change of a content declaration file, in epoch milliseconds. */
  editedAt: number;
};

/** Last change of a file, `undefined` when it no longer exists. */
const getEditedAt = async (filePath: string): Promise<number | undefined> => {
  try {
    return (await stat(filePath)).mtimeMs;
  } catch {
    return undefined;
  }
};

/**
 * Dictionaries whose content files changed last, the latest first. The dates
 * come from the disk, so changes made outside of the editor count too. Remote
 * dictionaries have no file, and are left out.
 */
export const findRecentlyEdited = async <Node extends DictionaryFiles>(
  nodes: Node[]
): Promise<RecentDictionary<Node>[]> => {
  const recentDictionaries = await Promise.all(
    nodes.map(async (node) => {
      const editionDates = await Promise.all(
        node.filePaths.map((filePath) =>
          getEditedAt(join(node.projectDir, filePath))
        )
      );

      return {
        node,
        editedAt: Math.max(
          0,
          ...editionDates.filter((editedAt) => editedAt !== undefined)
        ),
      };
    })
  );

  return recentDictionaries
    .filter(({ editedAt }) => editedAt > 0)
    .sort((first, second) => second.editedAt - first.editedAt)
    .slice(0, MAX_RECENT_DICTIONARIES);
};

/** Elapsed time since a change, such as `5 minutes ago`. */
export const formatEditedAt = (editedAt: number, now = Date.now()): string => {
  const elapsedTime = now - editedAt;
  const elapsedUnit = ELAPSED_UNITS.find(
    ({ duration }) => elapsedTime >= duration
  );

  if (!elapsedUnit) return 'just now';

  const { unit, duration } = elapsedUnit;
  // Rounded down: 90 minutes are `1 hour ago`
  const elapsedCount = Math.floor(elapsedTime / duration);

  return relativeTime(now, now - elapsedCount * duration, {
    locale: 'en',
    unit,
  });
};
