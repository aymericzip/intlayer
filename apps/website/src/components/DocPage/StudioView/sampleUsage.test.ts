import { describe, expect, it } from 'bun:test';
import { getSampleUsage } from './sampleUsage';

describe('getSampleUsage', () => {
  it('ends every range on the same day', () => {
    const week = getSampleUsage('last7Days').dailyTokens;
    const month = getSampleUsage('last30Days').dailyTokens;

    expect(week).toHaveLength(7);
    expect(month).toHaveLength(30);
    expect(month.slice(-7)).toEqual(week);
  });

  it('sums the tokens of the days listed', () => {
    const { dailyTokens, tokens } = getSampleUsage('last90Days');

    expect(tokens).toBe(dailyTokens.reduce((total, day) => total + day, 0));
  });
});
