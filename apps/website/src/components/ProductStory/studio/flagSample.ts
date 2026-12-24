/** Flag the story follows. */
export const STORY_FLAG_KEY = 'new-checkout';

type SampleFlag = {
  /** Boolean flags show a switch, string flags a list. */
  value: boolean | string;
  /** Values a string flag accepts. */
  choices?: readonly string[];
  ruleCount: number;
  updatedAt: string;
};

export const SAMPLE_FLAGS = {
  'express-delivery': { value: true, ruleCount: 1, updatedAt: '2026-12-18' },
  'gift-cards': { value: false, ruleCount: 0, updatedAt: '2026-12-13' },
  'new-checkout': { value: false, ruleCount: 0, updatedAt: '2026-12-22' },
  'pricing-layout': {
    value: 'list',
    choices: ['grid', 'list'],
    ruleCount: 0,
    updatedAt: '2026-12-22',
  },
  'search-engine': {
    value: 'semantic',
    choices: ['keyword', 'semantic'],
    ruleCount: 1,
    updatedAt: '2026-12-10',
  },
} as const satisfies Record<string, SampleFlag>;

export type FlagKey = keyof typeof SAMPLE_FLAGS;

/** Flag left out of the list on phones, for larger rows. */
export const PHONE_HIDDEN_FLAG: FlagKey = 'search-engine';

export const FLAG_KEYS = Object.keys(SAMPLE_FLAGS) as FlagKey[];

/** Flags changing the sample shop, in the order of its switches. */
export const SHOP_FLAG_KEYS = [
  'new-checkout',
  'express-delivery',
  'gift-cards',
] as const satisfies readonly FlagKey[];

export type ShopFlagKey = (typeof SHOP_FLAG_KEYS)[number];

/** Values changed since the sample project was created. */
export type FlagValues = Partial<Record<FlagKey, boolean | string>>;

/**
 * Current value of a flag.
 *
 * @param flagKey - Flag to read.
 * @param changes - Values changed so far.
 */
export const getFlagValue = (
  flagKey: FlagKey,
  changes: FlagValues
): boolean | string => changes[flagKey] ?? SAMPLE_FLAGS[flagKey].value;

/**
 * Whether a flag changes the sample shop.
 *
 * @param flagKey - Flag to look for.
 */
export const isShopFlag = (flagKey: FlagKey): flagKey is ShopFlagKey =>
  SHOP_FLAG_KEYS.some((shopFlagKey) => shopFlagKey === flagKey);
