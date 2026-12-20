/** Experiment shown in the hero preview. */
export const SAMPLE_EXPERIMENT_KEY = 'homepage-hero';

/** Variant the sample data makes the winner, in every locale. */
export const SAMPLE_WINNER_VARIANT = 'black_friday';

/** Scopes the preview can filter on: every locale, or a single one. */
export const RESULT_SCOPES = ['all', 'en', 'fr', 'ja'] as const;

export type ResultScope = (typeof RESULT_SCOPES)[number];

export type VariantResult = {
  variant: string;
  visitors: number;
  conversions: number;
};

/**
 * Illustrative results of the preview experiment. The per-locale rows add up
 * to the `all` rows, as the dashboard totals would.
 */
export const SAMPLE_RESULTS: Record<ResultScope, VariantResult[]> = {
  all: [
    { variant: 'default', visitors: 12480, conversions: 524 },
    { variant: 'black_friday', visitors: 12395, conversions: 669 },
  ],
  en: [
    { variant: 'default', visitors: 6210, conversions: 273 },
    { variant: 'black_friday', visitors: 6188, conversions: 340 },
  ],
  fr: [
    { variant: 'default', visitors: 3540, conversions: 142 },
    { variant: 'black_friday', visitors: 3502, conversions: 189 },
  ],
  ja: [
    { variant: 'default', visitors: 2730, conversions: 109 },
    { variant: 'black_friday', visitors: 2705, conversions: 140 },
  ],
};
