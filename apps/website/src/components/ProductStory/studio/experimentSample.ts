/** Languages the results of the sample experiment are split by. */
export const RESULT_LOCALES = ['en', 'fr', 'ja'] as const;

export type ResultLocale = (typeof RESULT_LOCALES)[number];

/** Versions compared by the sample experiment, the control first. */
export const SAMPLE_ARMS = ['default', 'black_friday'] as const;

export type SampleArm = (typeof SAMPLE_ARMS)[number];

export type ArmResult = { exposed: number; conversions: number };

/** Illustrative results: the variant wins overall, but not in Japanese. */
export const RESULTS_BY_LOCALE: Record<
  ResultLocale,
  Record<SampleArm, ArmResult>
> = {
  en: {
    default: { exposed: 6210, conversions: 273 },
    black_friday: { exposed: 6188, conversions: 340 },
  },
  fr: {
    default: { exposed: 3540, conversions: 142 },
    black_friday: { exposed: 3502, conversions: 189 },
  },
  ja: {
    default: { exposed: 2730, conversions: 109 },
    black_friday: { exposed: 2705, conversions: 98 },
  },
};

/**
 * Results of an arm in every language.
 *
 * @param arm - Arm to add up.
 */
export const getTotalResult = (arm: SampleArm): ArmResult =>
  RESULT_LOCALES.reduce<ArmResult>(
    (total, locale) => {
      const { exposed, conversions } = RESULTS_BY_LOCALE[locale][arm];

      return {
        exposed: total.exposed + exposed,
        conversions: total.conversions + conversions,
      };
    },
    { exposed: 0, conversions: 0 }
  );

/** Share of the exposed visitors who converted. */
export const getConversionRate = ({
  exposed,
  conversions,
}: ArmResult): number => (exposed === 0 ? 0 : conversions / exposed);

/**
 * Relative difference between an arm and the control.
 *
 * @returns 0.25 when the arm converts 25 % better.
 */
export const getLift = (arm: ArmResult, control: ArmResult): number => {
  const controlRate = getConversionRate(control);

  return controlRate === 0 ? 0 : getConversionRate(arm) / controlRate - 1;
};
