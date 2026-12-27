export const USAGE_RANGES = ['last7Days', 'last30Days', 'last90Days'] as const;

export type UsageRange = (typeof USAGE_RANGES)[number];

const RANGE_DAY_COUNTS: Record<UsageRange, number> = {
  last7Days: 7,
  last30Days: 30,
  last90Days: 90,
};

/** Tokens used by the sample project over two weeks, then repeated. */
const DAILY_TOKENS = [
  2_400, 5_100, 3_800, 900, 0, 6_200, 7_400, 4_300, 5_900, 2_800, 1_200, 0,
  8_100, 6_600,
] as const;

const TOKENS_PER_CREDIT = 10_000;
const TOKENS_PER_REQUEST = 700;

export type SampleUsage = {
  /** Oldest day first. */
  dailyTokens: number[];
  tokens: number;
  credits: number;
  requests: number;
};

/** AI usage of the sample project over the last days. */
export const getSampleUsage = (range: UsageRange): SampleUsage => {
  const dayCount = RANGE_DAY_COUNTS[range];
  const dailyTokens = Array.from({ length: dayCount }, (_, dayIndex) => {
    const daysAgo = dayCount - 1 - dayIndex;

    return DAILY_TOKENS[
      DAILY_TOKENS.length - 1 - (daysAgo % DAILY_TOKENS.length)
    ];
  });
  const tokens = dailyTokens.reduce<number>((total, day) => total + day, 0);

  return {
    dailyTokens,
    tokens,
    credits: Math.round((tokens / TOKENS_PER_CREDIT) * 10) / 10,
    requests: Math.round(tokens / TOKENS_PER_REQUEST),
  };
};
