import type { AITokenUsage } from '@intlayer/ai';

/** Prices of a model, in US dollars per million tokens. */
type TokenPrices = {
  input: number;
  cacheRead: number;
  cacheWrite: number;
  output: number;
};

type ModelPricing = TokenPrices & {
  /** Prices of the calls whose prompt exceeds `promptTokens`. */
  longPrompt?: TokenPrices & { promptTokens: number };
};

/** Model Intlayer's own key runs on (`DEFAULT_MODEL` of `@intlayer/ai`). */
export const PLATFORM_MODEL = 'claude-haiku-5-5';

/**
 * List prices, 5-minute cache writes.
 *
 * @see https://platform.claude.com/docs/en/about-claude/pricing
 */
const MODEL_PRICING = {
  'claude-opus-5-6': { input: 4, cacheRead: 0.2, cacheWrite: 5, output: 20 },
  'claude-opus-5-5': { input: 4, cacheRead: 0.2, cacheWrite: 5, output: 20 },
  'claude-sonnet-5-6': {
    input: 2,
    cacheRead: 0.1,
    cacheWrite: 2.5,
    output: 10,
  },
  'claude-sonnet-5-5': {
    input: 2,
    cacheRead: 0.1,
    cacheWrite: 2.5,
    output: 10,
  },
  'claude-haiku-5-5': {
    input: 0.1,
    cacheRead: 0.01,
    cacheWrite: 0.125,
    output: 0.5,
    longPrompt: {
      promptTokens: 100_000,
      input: 0.5,
      cacheRead: 0.05,
      cacheWrite: 0.625,
      output: 2.5,
    },
  },
  'claude-haiku-4-5': { input: 1, cacheRead: 0.1, cacheWrite: 1.25, output: 5 },
} as const satisfies Record<string, ModelPricing>;

/**
 * Price of one million credit tokens: what the platform model costs for three
 * tokens sent per token generated. One credit is thus a fixed amount of money,
 * whatever the model.
 */
const CREDIT_TOKEN_PRICE =
  (3 * MODEL_PRICING[PLATFORM_MODEL].input +
    MODEL_PRICING[PLATFORM_MODEL].output) /
  4;

/**
 * Prices of a model, dated ids included (`claude-haiku-4-5-20251001`), or
 * `undefined` when they are unknown.
 */
export const getModelPricing = (model?: string): ModelPricing | undefined =>
  Object.entries(MODEL_PRICING).find(
    ([modelId]) => model === modelId || model?.startsWith(`${modelId}-`)
  )?.[1];

/**
 * Converts the tokens of one model call into credit tokens, the unit deducted
 * from the credits: tokens weighted by their price. A model without a known
 * price counts as the platform one.
 */
export const getCreditTokens = (
  usage: AITokenUsage,
  model: string = PLATFORM_MODEL
): number => {
  const pricing: ModelPricing =
    getModelPricing(model) ?? MODEL_PRICING[PLATFORM_MODEL];
  const { inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens } =
    usage;

  const { longPrompt } = pricing;
  const prices: TokenPrices =
    longPrompt && inputTokens > longPrompt.promptTokens ? longPrompt : pricing;

  const uncachedInputTokens = Math.max(
    0,
    inputTokens - cacheReadTokens - cacheWriteTokens
  );

  const cost =
    uncachedInputTokens * prices.input +
    cacheReadTokens * prices.cacheRead +
    cacheWriteTokens * prices.cacheWrite +
    outputTokens * prices.output;

  return cost / CREDIT_TOKEN_PRICE;
};
