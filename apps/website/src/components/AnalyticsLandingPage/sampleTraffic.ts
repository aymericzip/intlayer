import type { AudienceRange } from '@intlayer/backend-contract/analytics';
import { apportion } from './apportion';
import { BOARD_DAY_COUNT, getAudienceBoard } from './sampleAudience';
import { getDayWeight, getNoise } from './sampleDayWeight';

/** Time ranges of the Analytics page of Studio, without its live view. */
export const TRAFFIC_RANGES = [
  '1h',
  '24h',
  '7d',
  '30d',
  '90d',
  '6mo',
  '1y',
  '3y',
] as const satisfies readonly AudienceRange[];

export type TrafficRange = (typeof TRAFFIC_RANGES)[number];

type BucketUnit = 'minute' | 'hour' | 'day' | 'week' | 'month';

type RangeDefinition = {
  /** How the range is written, as in "6 months". */
  duration: { value: number; unit: 'hour' | 'day' | 'month' | 'year' };
  bucketCount: number;
  bucket: { size: number; unit: BucketUnit };
};

/** Same buckets as Studio: minutes, hours, days, weeks, then months. */
export const TRAFFIC_RANGE_DEFINITIONS: Record<TrafficRange, RangeDefinition> =
  {
    '1h': {
      duration: { value: 1, unit: 'hour' },
      bucketCount: 12,
      bucket: { size: 5, unit: 'minute' },
    },
    '24h': {
      duration: { value: 24, unit: 'hour' },
      bucketCount: 24,
      bucket: { size: 1, unit: 'hour' },
    },
    '7d': {
      duration: { value: 7, unit: 'day' },
      bucketCount: 7,
      bucket: { size: 1, unit: 'day' },
    },
    '30d': {
      duration: { value: 30, unit: 'day' },
      bucketCount: 30,
      bucket: { size: 1, unit: 'day' },
    },
    '90d': {
      duration: { value: 90, unit: 'day' },
      bucketCount: 90,
      bucket: { size: 1, unit: 'day' },
    },
    '6mo': {
      duration: { value: 6, unit: 'month' },
      bucketCount: 26,
      bucket: { size: 1, unit: 'week' },
    },
    '1y': {
      duration: { value: 1, unit: 'year' },
      bucketCount: 52,
      bucket: { size: 1, unit: 'week' },
    },
    '3y': {
      duration: { value: 3, unit: 'year' },
      bucketCount: 36,
      bucket: { size: 1, unit: 'month' },
    },
  };

const DAYS_PER_WEEK = 7;
const DAYS_PER_MONTH = 30;

/** Page views of the last 30 days by days ago: the total of the board. */
const recentDays = getAudienceBoard({}).days.toReversed();

const viewsPerWeight =
  recentDays.reduce((total, views) => total + views, 0) /
  Array.from({ length: BOARD_DAY_COUNT }, (_, daysAgo) =>
    getDayWeight(daysAgo)
  ).reduce((total, weight) => total + weight, 0);

const getDayViews = (daysAgo: number): number =>
  recentDays[daysAgo] ?? Math.round(getDayWeight(daysAgo) * viewsPerWeight);

/** Page views of each of the last 24 hours, the current one last. */
const getHourViews = (): number[] =>
  apportion(
    getDayViews(0),
    Array.from({ length: 24 }, (_, hour) => {
      const daylight = Math.sin(((hour - 5) / 24) * Math.PI * 2) + 1.35;

      return daylight * (0.85 + getNoise(hour + 50) * 0.3);
    })
  );

/** Adds consecutive days together, the most recent group last. */
const getGroupedDays = (groupCount: number, groupSize: number): number[] =>
  Array.from({ length: groupCount }, (_, index) => {
    const firstDaysAgo = (groupCount - 1 - index) * groupSize;

    return Array.from({ length: groupSize }, (_day, offset) =>
      getDayViews(firstDaysAgo + offset)
    ).reduce((total, views) => total + views, 0);
  });

/**
 * Page views of a range, oldest bucket first. Every range reads the same days,
 * so a week holds exactly the views of its seven days.
 */
export const getTrafficSeries = (range: TrafficRange): number[] => {
  const { bucket, bucketCount } = TRAFFIC_RANGE_DEFINITIONS[range];

  switch (bucket.unit) {
    case 'minute':
      return apportion(
        getHourViews().at(-1) ?? 0,
        Array.from(
          { length: bucketCount },
          (_, index) => 0.7 + getNoise(index + 90) * 0.6
        )
      );
    case 'hour':
      return getHourViews();
    case 'day':
      return getGroupedDays(bucketCount, 1);
    case 'week':
      return getGroupedDays(bucketCount, DAYS_PER_WEEK);
    case 'month':
      return getGroupedDays(bucketCount, DAYS_PER_MONTH);
  }
};
