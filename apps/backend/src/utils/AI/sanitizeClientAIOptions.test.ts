import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { type AIOptions, AIProvider } from '@intlayer/ai';

const { isPublicHttpUrlMock, isSelfHostedMock } = vi.hoisted(() => ({
  isPublicHttpUrlMock: vi.fn<(url: string) => Promise<boolean>>(),
  isSelfHostedMock: vi.fn<() => boolean>(),
}));

const fetchPublicHttpUrl = vi.fn();

vi.mock('@utils/isPublicUrl', () => ({
  isPublicHttpUrl: isPublicHttpUrlMock,
  fetchPublicHttpUrl,
}));
vi.mock('@utils/isSelfHosted', () => ({ isSelfHosted: isSelfHostedMock }));

const { sanitizeClientAIOptions } = await import('./sanitizeClientAIOptions');

describe('sanitizeClientAIOptions', () => {
  beforeEach(() => {
    isPublicHttpUrlMock.mockReset();
    isSelfHostedMock.mockReset().mockReturnValue(false);
  });

  it('drops routing options when the platform or project key is used', async () => {
    await expect(
      sanitizeClientAIOptions({
        provider: AIProvider.OPENAI,
        model: 'gpt-x',
        baseURL: 'https://attacker.example/v1',
        temperature: 0.3,
        applicationContext: 'A todo app',
        headers: { 'x-forward': 'attacker' },
      } as never)
    ).resolves.toEqual({ temperature: 0.3, applicationContext: 'A todo app' });
    expect(isPublicHttpUrlMock).not.toHaveBeenCalled();
  });

  it('treats a masked key as no key', async () => {
    await expect(
      sanitizeClientAIOptions({
        apiKey: 'sk-****',
        baseURL: 'https://attacker.example/v1',
      })
    ).resolves.toEqual({});
  });

  it('keeps a public baseURL used with the client own key', async () => {
    isPublicHttpUrlMock.mockResolvedValue(true);
    const aiOptions = {
      apiKey: 'sk-own',
      baseURL: 'https://gateway.example/v1',
    };

    await expect(sanitizeClientAIOptions(aiOptions)).resolves.toEqual({
      ...aiOptions,
      fetch: fetchPublicHttpUrl,
    } as never);
  });

  it('refuses a private baseURL outside self-hosted', async () => {
    isPublicHttpUrlMock.mockResolvedValue(false);

    await expect(
      sanitizeClientAIOptions({
        apiKey: 'sk-own',
        baseURL: 'http://169.254.169.254/latest',
      })
    ).resolves.toBeNull();
  });

  it('refuses local providers without a public baseURL', async () => {
    await expect(
      sanitizeClientAIOptions({ apiKey: 'own', provider: AIProvider.OLLAMA })
    ).resolves.toBeNull();
  });

  it('refuses coding agents, even on self-hosted deployments', async () => {
    isSelfHostedMock.mockReturnValue(true);

    await expect(
      sanitizeClientAIOptions({
        apiKey: 'own',
        provider: 'claude-code',
      })
    ).resolves.toBeNull();
  });

  it('allows local endpoints on self-hosted deployments', async () => {
    isSelfHostedMock.mockReturnValue(true);
    const aiOptions: AIOptions = {
      apiKey: 'own',
      provider: AIProvider.OLLAMA,
      baseURL: 'http://localhost:11434/v1',
    };

    await expect(sanitizeClientAIOptions(aiOptions)).resolves.toBe(aiOptions);
  });
});
