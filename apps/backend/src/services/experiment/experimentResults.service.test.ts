import { describe, expect, it, vi } from 'bun:test';

vi.mock('@schemas/analyticsEvent.schema', () => ({
  AnalyticsRollupModel: { aggregate: vi.fn() },
}));

const { buildExperimentResults, getPrimaryGoal, urlPatternToRegExp } =
  await import('./experimentResults.service');

const experiment = {
  key: 'cta-test',
  arms: [
    { value: 'default', weight: 1, isControl: true },
    { value: 'urgent', weight: 1, isControl: false },
  ],
  minimumDetectableEffect: 0.2,
  contentRevisionsAtStart: { cta: 'v3' },
};

describe('buildExperimentResults', () => {
  it('declares a winner once the sample is reached', () => {
    const results = buildExperimentResults(
      experiment,
      {
        exposures: [
          { day: '2026-12-01', variant: 'default', locale: 'en', count: 10000 },
          { day: '2026-12-01', variant: 'urgent', locale: 'en', count: 10000 },
        ],
        conversions: [
          { day: '2026-12-01', variant: 'default', locale: 'en', count: 500 },
          { day: '2026-12-01', variant: 'urgent', locale: 'en', count: 700 },
        ],
      },
      { cta: 'v3' }
    );

    expect(results.arms.map((arm) => arm.exposed)).toEqual([10000, 10000]);
    expect(results.arms[1]?.rate).toBeCloseTo(0.07, 6);
    expect(results.arms[1]?.probabilityBest).toBeGreaterThan(0.99);
    expect(results.verdict).toMatchObject({
      state: 'winner',
      winnerValue: 'urgent',
      remainingSample: 0,
    });
    expect(results.sampleRatioMismatch.detected).toBe(false);
    expect(results.contentChanged.detected).toBe(false);
    expect(results.segments).toHaveLength(1);
  });

  it('keeps collecting while the arms are small, and sums the days', () => {
    const results = buildExperimentResults(
      experiment,
      {
        exposures: [
          { day: '2026-12-01', variant: 'default', count: 40 },
          { day: '2026-12-02', variant: 'default', count: 60 },
          { day: '2026-12-02', variant: 'urgent', count: 90 },
        ],
        conversions: [{ day: '2026-12-02', variant: 'urgent', count: 9 }],
      },
      { cta: 'v4' }
    );

    expect(results.verdict.state).toBe('collecting');
    expect(results.verdict.remainingSample).toBeGreaterThan(0);
    expect(results.daily.map((point) => point.arms.default?.exposed)).toEqual([
      40, 100,
    ]);
    expect(results.contentChanged).toEqual({
      detected: true,
      targets: ['cta'],
    });
  });

  it('reports a split far from the weights, without verdict', () => {
    const results = buildExperimentResults(
      experiment,
      {
        exposures: [
          { day: '2026-12-01', variant: 'default', count: 20000 },
          { day: '2026-12-01', variant: 'urgent', count: 10000 },
        ],
        conversions: [],
      },
      {}
    );

    expect(results.sampleRatioMismatch.detected).toBe(true);
    expect(results.verdict.state).toBe('collecting');
  });
});

describe('getPrimaryGoal', () => {
  it('prefers the primary goal, then the first one', () => {
    const signup = {
      key: 'signup',
      kind: 'event' as const,
      metric: 'conversion' as const,
      isPrimary: false,
    };
    const checkout = { ...signup, key: 'checkout', isPrimary: true };

    expect(getPrimaryGoal([signup, checkout])?.key).toBe('checkout');
    expect(getPrimaryGoal([signup])?.key).toBe('signup');
    expect(getPrimaryGoal([])).toBeUndefined();
  });
});

describe('urlPatternToRegExp', () => {
  it('matches the whole pathname, with * as any run of characters', () => {
    const exact = urlPatternToRegExp('/thank-you');
    const wildcard = urlPatternToRegExp('/checkout/*/done');

    expect(exact.test('/thank-you')).toBe(true);
    expect(exact.test('/thank-you/again')).toBe(false);
    expect(wildcard.test('/checkout/cart/done')).toBe(true);
    expect(wildcard.test('/checkout/done')).toBe(false);
    // Literal characters stay literal
    expect(urlPatternToRegExp('/a.b').test('/axb')).toBe(false);
  });
});
