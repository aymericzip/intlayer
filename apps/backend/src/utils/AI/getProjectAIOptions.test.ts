import { afterEach, describe, expect, it, vi } from 'bun:test';

vi.mock('@services/project.service', () => ({
  getProjectById: vi.fn(),
}));

import { resolveProjectAIOptions } from './getProjectAIOptions';

const AI_CONFIGURATION = {
  provider: 'openai',
  model: 'gpt-5-mini',
  apiKey: 'sk-own-key',
  apiKeyConfigured: true,
} as const;

describe('resolveProjectAIOptions', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns undefined without AI configuration', () => {
    expect(resolveProjectAIOptions(undefined)).toBeUndefined();
  });

  it('returns the AI options without the internal flags', () => {
    expect(
      resolveProjectAIOptions({
        ...AI_CONFIGURATION,
        isOwnAPIKeyEnabled: true,
      } as never)
    ).toEqual({
      fetch: expect.any(Function),
      provider: 'openai',
      model: 'gpt-5-mini',
      apiKey: 'sk-own-key',
    });
  });

  it('ignores a coding agent, which only the CLI can run', () => {
    expect(
      resolveProjectAIOptions({
        provider: 'claude-code',
        model: 'haiku',
        apiKey: 'sk-own-key',
        applicationContext: 'A todo app',
      } as never)
    ).toEqual({ applicationContext: 'A todo app' });
  });

  it('treats a missing switch as enabled', () => {
    expect(resolveProjectAIOptions(AI_CONFIGURATION as never)?.apiKey).toBe(
      'sk-own-key'
    );
  });

  it('never sends the platform key to the provider of the project', () => {
    expect(
      resolveProjectAIOptions({
        provider: 'openai',
        model: 'gpt-5-mini',
        baseURL: 'https://proxy.example.com',
        temperature: 0.2,
      } as never)
    ).toEqual({ temperature: 0.2 } as never);
  });

  it('keeps the options of a project whose own key is masked', () => {
    expect(
      resolveProjectAIOptions({
        ...AI_CONFIGURATION,
        apiKey: 'sk-***key',
      } as never)
    ).toMatchObject({ provider: 'openai', apiKey: 'sk-***key' });
  });

  it('keeps a local provider, which needs no key', () => {
    expect(
      resolveProjectAIOptions({ provider: 'ollama', model: 'llama' } as never)
    ).toEqual({
      provider: 'ollama',
      model: 'llama',
      fetch: expect.any(Function),
    } as never);
  });

  it('drops the project configuration when the own key is disabled', () => {
    expect(
      resolveProjectAIOptions({
        ...AI_CONFIGURATION,
        isOwnAPIKeyEnabled: false,
      } as never)
    ).toBeUndefined();
  });

  it('keeps the own key on self-hosted instances even when disabled', () => {
    vi.stubEnv('SELF_HOSTED', 'true');

    expect(
      resolveProjectAIOptions({
        ...AI_CONFIGURATION,
        isOwnAPIKeyEnabled: false,
      } as never)?.apiKey
    ).toBe('sk-own-key');
  });
});
