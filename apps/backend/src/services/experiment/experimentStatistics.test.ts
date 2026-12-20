import { describe, expect, it } from 'bun:test';
import {
  compareWithControl,
  getPosterior,
  getRequiredSamplePerArm,
  getSampleRatioMismatchPValue,
  normalCumulative,
} from './experimentStatistics';

describe('normalCumulative', () => {
  it('matches the reference values', () => {
    expect(normalCumulative(0)).toBeCloseTo(0.5, 6);
    expect(normalCumulative(1.959964)).toBeCloseTo(0.975, 5);
    expect(normalCumulative(-1)).toBeCloseTo(0.158655, 5);
  });
});

describe('getPosterior', () => {
  it('uses a Beta(1, 1) prior', () => {
    expect(getPosterior(0, 0).mean).toBe(0.5);
    expect(getPosterior(98, 8).mean).toBeCloseTo(0.09, 6);
  });
});

describe('compareWithControl', () => {
  it('gives an even chance to identical arms', () => {
    const comparison = compareWithControl(
      { exposed: 1000, conversions: 100 },
      { exposed: 1000, conversions: 100 }
    );

    expect(comparison.lift).toBeCloseTo(0, 10);
    expect(comparison.probabilityBetter).toBeCloseTo(0.5, 6);
    expect(comparison.liftInterval[0]).toBeLessThan(0);
    expect(comparison.liftInterval[1]).toBeGreaterThan(0);
  });

  it('detects a clear winner with a small expected loss', () => {
    const comparison = compareWithControl(
      { exposed: 5000, conversions: 650 },
      { exposed: 5000, conversions: 500 }
    );

    expect(comparison.lift).toBeCloseTo(0.3, 1);
    expect(comparison.probabilityBetter).toBeGreaterThan(0.999);
    expect(comparison.expectedLoss).toBeLessThan(0.001);
    expect(comparison.liftInterval[0]).toBeGreaterThan(0);
  });
});

describe('getRequiredSamplePerArm', () => {
  it('matches the usual two-proportion sample size', () => {
    // 10 % baseline, +20 % relative: about 3,800 visitors per arm
    expect(getRequiredSamplePerArm(0.1, 0.2)).toBeGreaterThan(3700);
    expect(getRequiredSamplePerArm(0.1, 0.2)).toBeLessThan(3900);
  });

  it('needs more visitors for a smaller effect', () => {
    expect(getRequiredSamplePerArm(0.1, 0.05)).toBeGreaterThan(
      getRequiredSamplePerArm(0.1, 0.2)
    );
  });
});

describe('getSampleRatioMismatchPValue', () => {
  it('accepts a split that follows the weights', () => {
    expect(getSampleRatioMismatchPValue([5000, 5030], [1, 1])).toBeGreaterThan(
      0.5
    );
  });

  it('flags a split far from the weights', () => {
    // chi-square 20 with 1 degree of freedom: p ≈ 7.7e-6
    expect(getSampleRatioMismatchPValue([5000, 4553], [1, 1])).toBeLessThan(
      0.001
    );
    expect(getSampleRatioMismatchPValue([1000, 1000], [1, 3])).toBeLessThan(
      1e-10
    );
  });

  it('matches the chi-square reference with two degrees of freedom', () => {
    // Q(1, x / 2) = exp(-x / 2): chi-square 6 gives exp(-3)
    const observed = [100, 100, 100];
    const pValue = getSampleRatioMismatchPValue(observed, [1, 1, 1]);

    expect(pValue).toBeCloseTo(1, 6);
    expect(getSampleRatioMismatchPValue([130, 100, 70], [1, 1, 1])).toBeCloseTo(
      Math.exp(-9),
      6
    );
  });
});
