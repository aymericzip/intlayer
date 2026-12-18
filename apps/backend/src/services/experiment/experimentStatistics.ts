/**
 * Statistics of the experiments (spec §6.4): pure functions, no database.
 * Conversion rates use a Beta-Binomial model with a Beta(1, 1) prior, read
 * through its normal approximation so results stay deterministic.
 */

/** Standard normal density. */
const normalDensity = (value: number): number =>
  Math.exp((-value * value) / 2) / Math.sqrt(2 * Math.PI);

/**
 * Standard normal cumulative distribution (Abramowitz and Stegun 7.1.26,
 * error below 1.5e-7).
 */
export const normalCumulative = (value: number): number => {
  const sign = value < 0 ? -1 : 1;
  const scaled = Math.abs(value) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * scaled);
  const polynomial =
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) *
      t +
      0.254829592) *
    t;
  const errorFunction = 1 - polynomial * Math.exp(-scaled * scaled);

  return 0.5 * (1 + sign * errorFunction);
};

/** Quantile of the standard normal distribution for 0.975 and 0.8. */
const Z_TWO_SIDED_95 = 1.959963984540054;
const Z_POWER_80 = 0.8416212335729143;

/** Mean and variance of the posterior Beta(1 + conversions, 1 + misses). */
export const getPosterior = (
  exposed: number,
  conversions: number
): { mean: number; variance: number } => {
  const alpha = 1 + conversions;
  const beta = 1 + Math.max(exposed - conversions, 0);
  const total = alpha + beta;

  return {
    mean: alpha / total,
    variance: (alpha * beta) / (total * total * (total + 1)),
  };
};

/** Comparison of an arm with the control. */
export type ArmComparison = {
  /** Relative lift of the posterior means. */
  lift: number;
  /** 95 % credible interval of the relative lift. */
  liftInterval: [number, number];
  /** Probability that the arm converts better than the control. */
  probabilityBetter: number;
  /** Expected loss of choosing the arm, relative to the control rate. */
  expectedLoss: number;
};

/**
 * Compares an arm with the control.
 *
 * @param arm - Visitors exposed and converted in the arm.
 * @param control - Visitors exposed and converted in the control.
 */
export const compareWithControl = (
  arm: { exposed: number; conversions: number },
  control: { exposed: number; conversions: number }
): ArmComparison => {
  const armPosterior = getPosterior(arm.exposed, arm.conversions);
  const controlPosterior = getPosterior(control.exposed, control.conversions);
  const difference = armPosterior.mean - controlPosterior.mean;
  const deviation = Math.sqrt(
    armPosterior.variance + controlPosterior.variance
  );
  const controlMean = controlPosterior.mean;
  const standardized = deviation > 0 ? difference / deviation : 0;
  // E[max(control - arm, 0)] for a normal difference
  const loss =
    deviation * normalDensity(standardized) -
    difference * normalCumulative(-standardized);

  return {
    lift: difference / controlMean,
    liftInterval: [
      (difference - Z_TWO_SIDED_95 * deviation) / controlMean,
      (difference + Z_TWO_SIDED_95 * deviation) / controlMean,
    ],
    probabilityBetter: normalCumulative(standardized),
    expectedLoss: Math.max(loss, 0) / controlMean,
  };
};

/**
 * Visitors needed per arm to detect a relative lift of
 * `minimumDetectableEffect` on `baselineRate` (two-sided, alpha 0.05, power
 * 0.8).
 *
 * @param baselineRate - Conversion rate of the control, in (0, 1).
 * @param minimumDetectableEffect - Relative lift to detect, above 0.
 */
export const getRequiredSamplePerArm = (
  baselineRate: number,
  minimumDetectableEffect: number
): number => {
  const control = Math.min(Math.max(baselineRate, 0.0001), 0.9999);
  const variant = Math.min(control * (1 + minimumDetectableEffect), 0.9999);
  const difference = Math.abs(variant - control);

  if (difference === 0) return Number.POSITIVE_INFINITY;

  const pooled = (control + variant) / 2;
  const numerator =
    Z_TWO_SIDED_95 * Math.sqrt(2 * pooled * (1 - pooled)) +
    Z_POWER_80 * Math.sqrt(control * (1 - control) + variant * (1 - variant));

  return Math.ceil((numerator * numerator) / (difference * difference));
};

/** Natural logarithm of the gamma function (Lanczos approximation). */
const logGamma = (value: number): number => {
  const coefficients = [
    76.18009172947146, -86.50532032941678, 24.01409824083091,
    -1.231739572450155, 0.001208650973866179, -0.000005395239384953,
  ];
  let series = 1.000000000190015;

  for (const [index, coefficient] of coefficients.entries()) {
    series += coefficient / (value + index + 1);
  }

  const shifted = value + 5.5;

  return (
    (value + 0.5) * Math.log(shifted) -
    shifted +
    Math.log((2.5066282746310002 * series) / value)
  );
};

/**
 * Upper regularized incomplete gamma Q(shape, value), by series below
 * `shape + 1` and by continued fraction above.
 */
const upperRegularizedGamma = (shape: number, value: number): number => {
  if (value <= 0) return 1;

  const logPrefix = -value + shape * Math.log(value) - logGamma(shape);

  if (value < shape + 1) {
    let term = 1 / shape;
    let sum = term;

    for (let index = 1; index < 500; index++) {
      term *= value / (shape + index);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-14) break;
    }

    return 1 - sum * Math.exp(logPrefix);
  }

  const tiny = 1e-300;
  let b = value + 1 - shape;
  let c = 1 / tiny;
  let d = 1 / b;
  let fraction = d;

  for (let index = 1; index < 500; index++) {
    const a = -index * (index - shape);
    b += 2;
    d = a * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + a / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const delta = d * c;
    fraction *= delta;
    if (Math.abs(delta - 1) < 1e-14) break;
  }

  return Math.exp(logPrefix) * fraction;
};

/**
 * Sample ratio mismatch: chi-square test of the observed split against the
 * weights of the arms.
 *
 * @param observed - Visitors exposed per arm.
 * @param weights - Weight of each arm, same order.
 * @returns The p-value, `1` when there is nothing to test.
 */
export const getSampleRatioMismatchPValue = (
  observed: number[],
  weights: number[]
): number => {
  const total = observed.reduce((sum, count) => sum + count, 0);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  if (observed.length < 2 || total === 0 || totalWeight <= 0) return 1;

  let chiSquare = 0;

  for (const [index, count] of observed.entries()) {
    const expected = (total * (weights[index] ?? 0)) / totalWeight;

    if (expected > 0) chiSquare += (count - expected) ** 2 / expected;
  }

  return upperRegularizedGamma((observed.length - 1) / 2, chiSquare / 2);
};
