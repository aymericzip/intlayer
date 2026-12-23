import { getAudienceBoard } from './sampleAudience';

/** Views of the home page: a text placed at its top is displayed as often. */
const homeViews =
  getAudienceBoard({}).pages.find(({ key }) => key === '/')?.value ?? 0;

type ContentExposure = {
  dictionaryKey: string;
  keyPath: string;
  exposures: number;
};

/** Share of the home page views that displayed each text, in page order. */
const EXPOSURE_SHARES: readonly [
  dictionaryKey: string,
  keyPath: string,
  share: number,
][] = [
  ['hero', 'title', 1],
  ['hero', 'description', 1],
  ['hero', 'callToAction', 1],
  ['features', 'title', 0.86],
  ['features', 'items[0]', 0.86],
  ['features', 'items[1]', 0.61],
  ['reviews', 'title', 0.58],
  ['reviews', 'quote', 0.52],
  ['pricing-teaser', 'title', 0.47],
  ['pricing-teaser', 'discount', 0.21],
  ['faq', 'title', 0.33],
  ['faq', 'answers[0]', 0.17],
  ['newsletter', 'title', 0.29],
  ['newsletter', 'success', 0.03],
  ['footer', 'links', 0.95],
  ['summer-sale', 'banner', 0.0011],
];

/** Fictional number of times each text of the home page was displayed. */
export const CONTENT_EXPOSURES: readonly ContentExposure[] =
  EXPOSURE_SHARES.map(([dictionaryKey, keyPath, share]) => ({
    dictionaryKey,
    keyPath,
    exposures: Math.round(homeViews * share),
  }));
