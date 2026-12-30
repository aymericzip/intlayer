import { describe, expect, it } from 'bun:test';
import type { AnalyticsReport } from '@intlayer/backend-contract/analytics';
import {
  buildGoalExperiments,
  buildTrackedGoals,
  getTrackedGoalsRequest,
  listDays,
} from './trackedGoalsUtils';

/** Report with the given rows over 2026-12-16 → 2026-12-18. */
const createReport = (rows: AnalyticsReport['rows']): AnalyticsReport => ({
  dimensions: [],
  metrics: [],
  dateRanges: [
    { name: 'range_0', startDate: '2026-12-16', endDate: '2026-12-18' },
  ],
  rows,
  rowCount: rows.length,
  totals: [],
  metadata: {
    timeZone: 'UTC',
    dataSince: '2026-12-01',
    truncated: false,
    warnings: [],
  },
});

describe('trackedGoals', () => {
  it('reads the window with today included', () => {
    expect(getTrackedGoalsRequest(7).dateRanges).toEqual([
      { startDate: '6daysAgo', endDate: 'today' },
    ]);
  });

  it('lists every day of a range, across a month end', () => {
    expect(listDays('2026-11-29', '2026-12-01')).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
    ]);
  });

  it('builds goals, most frequent first, with a value per day', () => {
    const goals = buildTrackedGoals(
      createReport([
        {
          goal: 'signup',
          date: '2026-12-16',
          conversions: 2,
          conversionValue: 0,
        },
        {
          goal: 'purchase',
          date: '2026-12-16',
          conversions: 1,
          conversionValue: 40,
        },
        {
          goal: 'purchase',
          date: '2026-12-18',
          conversions: 3,
          conversionValue: 90,
        },
        {
          goal: '(not set)',
          date: '2026-12-18',
          conversions: 5,
          conversionValue: 0,
        },
      ])
    );

    expect(goals.map(({ goal }) => goal)).toEqual(['purchase', 'signup']);
    expect(goals[0]).toMatchObject({ conversions: 4, value: 130 });
    expect(goals[0]?.series).toEqual([
      { day: '2026-12-16', conversions: 1 },
      { day: '2026-12-17', conversions: 0 },
      { day: '2026-12-18', conversions: 3 },
    ]);
  });

  it('groups the arms of each experiment, by goal', () => {
    const experiments = buildGoalExperiments(
      createReport([
        {
          goal: 'signup',
          experimentKey: 'cta-copy',
          variant: 'urgent',
          conversions: 4,
        },
        {
          goal: 'signup',
          experimentKey: 'cta-copy',
          variant: 'default',
          conversions: 2,
        },
        {
          goal: 'signup',
          experimentKey: 'hero',
          variant: 'b',
          conversions: 1,
        },
        {
          goal: 'purchase',
          experimentKey: 'hero',
          variant: 'b',
          conversions: 3,
        },
      ])
    );

    expect(experiments.get('signup')).toEqual([
      {
        experimentKey: 'cta-copy',
        conversions: 6,
        variants: [
          { variant: 'default', conversions: 2 },
          { variant: 'urgent', conversions: 4 },
        ],
      },
      {
        experimentKey: 'hero',
        conversions: 1,
        variants: [{ variant: 'b', conversions: 1 }],
      },
    ]);
    expect(experiments.get('purchase')).toEqual([
      {
        experimentKey: 'hero',
        conversions: 3,
        variants: [{ variant: 'b', conversions: 3 }],
      },
    ]);
  });
});
