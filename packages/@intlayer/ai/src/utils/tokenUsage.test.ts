import { describe, expect, it } from 'bun:test';
import type { LanguageModelUsage } from 'ai';
import { toAITokenUsage } from './tokenUsage';

describe('toAITokenUsage', () => {
  it('splits the cached tokens from the others', () => {
    expect(
      toAITokenUsage({
        inputTokens: 1_000,
        inputTokenDetails: {
          noCacheTokens: 300,
          cacheReadTokens: 600,
          cacheWriteTokens: 100,
        },
        outputTokens: 50,
        outputTokenDetails: { textTokens: 50, reasoningTokens: undefined },
        totalTokens: 1_050,
      })
    ).toEqual({
      inputTokens: 1_000,
      cacheReadTokens: 600,
      cacheWriteTokens: 100,
      outputTokens: 50,
    });
  });

  it('counts a bare total as input and a missing usage as zero', () => {
    expect(
      toAITokenUsage({ totalTokens: 80 } as LanguageModelUsage).inputTokens
    ).toBe(80);
    expect(toAITokenUsage(undefined)).toEqual({
      inputTokens: 0,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
      outputTokens: 0,
    });
  });
});
