import type { AIUsageCounts, AIUsageReport } from '@/types/aiCreditUsage.types';
import { convertTokensToCredits, formatUTCDay } from './aiCredits';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/** AI calls grouped by `_id`, as aggregated from the usage ledger. */
export type AIUsageRow<GroupId> = {
  _id: GroupId;
  tokens: number;
  /** Part of `tokens` that ran on Intlayer's key. */
  billedTokens: number;
  requestCount: number;
};

/** Access key, with the member who created it. */
export type NamedAccessKey = { clientId: string; name: string; userId: string };

/** Counts of an aggregated row, its billed tokens converted into credits. */
export const toAIUsageCounts = ({
  tokens,
  billedTokens,
  requestCount,
}: Omit<AIUsageRow<unknown>, '_id'>): AIUsageCounts => ({
  tokens,
  credits: convertTokensToCredits(billedTokens),
  requestCount,
});

/**
 * Turns the rows grouped by day into a continuous series starting at `from`:
 * days without usage are present with zeros.
 */
export const buildAIUsageDays = (
  rows: readonly AIUsageRow<string>[],
  from: Date,
  dayCount: number
): AIUsageReport['days'] => {
  const rowsByDate = new Map(rows.map((row) => [row._id, row]));

  return Array.from({ length: dayCount }, (_unused, dayIndex) => {
    const date = formatUTCDay(
      new Date(from.getTime() + dayIndex * MILLISECONDS_PER_DAY)
    );

    return {
      date,
      ...toAIUsageCounts(
        rowsByDate.get(date) ?? { tokens: 0, billedTokens: 0, requestCount: 0 }
      ),
    };
  });
};

/**
 * Names the usage of each access key.
 *
 * @param rows - Usage by `clientId`, `null` for the calls made without a key.
 * @param accessKeys - Existing keys. The name of a deleted one is `null`.
 * @param creatorId - Keeps only the keys created by this member.
 */
export const nameAccessKeyUsage = (
  rows: readonly AIUsageRow<string | null>[],
  accessKeys: readonly NamedAccessKey[],
  creatorId?: string
): AIUsageReport['byAccessKey'] => {
  const accessKeysById = new Map(
    accessKeys.map((accessKey) => [accessKey.clientId, accessKey])
  );

  return rows
    .filter(
      (row) =>
        creatorId === undefined ||
        (row._id !== null && accessKeysById.get(row._id)?.userId === creatorId)
    )
    .map((row) => ({
      accessKeyId: row._id,
      name: (row._id && accessKeysById.get(row._id)?.name) || null,
      ...toAIUsageCounts(row),
    }));
};
