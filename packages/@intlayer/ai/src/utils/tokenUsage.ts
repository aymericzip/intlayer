import type { LanguageModelUsage } from 'ai';

/** Tokens of one model call, split by what providers price differently. */
export type AITokenUsage = {
  /** Every token sent, cached ones included. */
  inputTokens: number;
  /** Part of `inputTokens` read from the prompt cache. */
  cacheReadTokens: number;
  /** Part of `inputTokens` written to the prompt cache. */
  cacheWriteTokens: number;
  /** Tokens generated, reasoning included. */
  outputTokens: number;
};

/**
 * Normalizes the usage reported by the AI SDK. The tokens a provider only
 * reports as a total count as input.
 */
export const toAITokenUsage = (
  usage: LanguageModelUsage | undefined
): AITokenUsage => {
  const outputTokens = usage?.outputTokens ?? 0;

  return {
    inputTokens:
      usage?.inputTokens ??
      Math.max(0, (usage?.totalTokens ?? 0) - outputTokens),
    cacheReadTokens: usage?.inputTokenDetails?.cacheReadTokens ?? 0,
    cacheWriteTokens: usage?.inputTokenDetails?.cacheWriteTokens ?? 0,
    outputTokens,
  };
};
