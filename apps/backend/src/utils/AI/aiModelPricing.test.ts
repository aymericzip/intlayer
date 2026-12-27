import { describe, expect, it } from 'bun:test';
import { AIProvider, type AITokenUsage, getAIConfig } from '@intlayer/ai';
import { getAIModelIdentity } from '@utils/aiCredits';
import {
  getCreditTokens,
  getModelPricing,
  PLATFORM_MODEL,
} from './aiModelPricing';

const createUsage = (usage: Partial<AITokenUsage>): AITokenUsage => ({
  inputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  outputTokens: 0,
  ...usage,
});

describe('getCreditTokens', () => {
  it('counts one credit token per token at three sent for one generated', () => {
    expect(
      getCreditTokens(createUsage({ inputTokens: 750, outputTokens: 250 }))
    ).toBeCloseTo(1_000);
  });

  it('charges generated tokens more than sent ones, and cached ones less', () => {
    const sent = getCreditTokens(createUsage({ inputTokens: 1_000 }));
    const generated = getCreditTokens(createUsage({ outputTokens: 1_000 }));
    const cached = getCreditTokens(
      createUsage({ inputTokens: 1_000, cacheReadTokens: 1_000 })
    );

    expect(generated / sent).toBeCloseTo(5);
    expect(cached / sent).toBeCloseTo(0.1);
  });

  it('follows the price of the model', () => {
    const usage = createUsage({ inputTokens: 1_000, outputTokens: 1_000 });

    expect(
      getCreditTokens(usage, 'claude-sonnet-5-6') / getCreditTokens(usage)
    ).toBeCloseTo(20);
    expect(getCreditTokens(usage, 'unknown-model')).toBe(
      getCreditTokens(usage)
    );
  });

  it('applies the long prompt prices above the threshold only', () => {
    const atThreshold = getCreditTokens(createUsage({ inputTokens: 100_000 }));
    const aboveThreshold = getCreditTokens(
      createUsage({ inputTokens: 100_001 })
    );

    expect(aboveThreshold / atThreshold).toBeCloseTo(5, 3);
  });
});

describe('getModelPricing', () => {
  it('reads dated model ids', () => {
    expect(getModelPricing('claude-haiku-4-5-20251001')).toBe(
      getModelPricing('claude-haiku-4-5')
    );
    expect(getModelPricing('gpt-5')).toBeUndefined();
  });

  it('prices the model the platform key really runs on', async () => {
    const aiConfig = await getAIConfig({
      userOptions: { provider: AIProvider.ANTHROPIC, apiKey: 'sk-test' },
      accessType: ['apiKey'],
    });

    expect(getAIModelIdentity(aiConfig).model).toBe(PLATFORM_MODEL);
  });
});
