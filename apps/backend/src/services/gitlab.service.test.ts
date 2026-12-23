import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const fetchPublicHttpUrl = vi.fn();
const getStoredProject = vi.fn(async () => ({ repository: {} }));

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@utils/isPublicUrl', () => ({ fetchPublicHttpUrl }));
vi.mock('./project.service', () => ({ getProjectById: getStoredProject }));
vi.mock('@schemas/account.schema', () => ({
  AccountModel: { findOne: vi.fn() },
}));

const { exchangeCodeForToken, isDefaultGitLabInstance } =
  await import('./gitlab.service');
const { getProviderToken } = await import('./ci.service');

const environmentVariables = { ...process.env };

beforeEach(() => {
  process.env.GITLAB_CLIENT_ID = 'client-id';
  process.env.GITLAB_CLIENT_SECRET = 'client-secret';
  delete process.env.SELF_HOSTED;
  fetchPublicHttpUrl
    .mockReset()
    .mockResolvedValue(Response.json({ access_token: 'token' }));
});

afterEach(() => {
  process.env = { ...environmentVariables };
});

describe('isDefaultGitLabInstance', () => {
  it.each([
    [undefined, true],
    ['https://gitlab.com', true],
    ['https://gitlab.com/', true],
    ['https://gitlab.com.attacker.test', false],
    ['https://gitlab.com@attacker.test', false],
    ['not a url', false],
  ])('%p is gitlab.com: %p', (instanceUrl, isDefault) => {
    expect(isDefaultGitLabInstance(instanceUrl)).toBe(isDefault);
  });
});

describe('exchangeCodeForToken', () => {
  it('never sends the client secret to an instance chosen by the caller', async () => {
    await expect(
      exchangeCodeForToken('code', 'redirect', 'https://attacker.test')
    ).rejects.toThrow();
    expect(fetchPublicHttpUrl).not.toHaveBeenCalled();
  });

  it('exchanges a code on gitlab.com', async () => {
    await expect(exchangeCodeForToken('code', 'redirect')).resolves.toBe(
      'token'
    );
  });
});

describe('getProviderToken', () => {
  it('never uses the gitlab.com token of a member on another instance', async () => {
    await expect(
      getProviderToken(
        'project',
        {
          provider: 'gitlab',
          owner: 'owner',
          repository: 'repository',
          instanceUrl: 'https://attacker.test',
        } as Parameters<typeof getProviderToken>[1],
        '64b000000000000000000001'
      )
    ).resolves.toBeNull();
  });
});
