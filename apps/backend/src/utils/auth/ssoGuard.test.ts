import { afterEach, describe, expect, it, vi } from 'bun:test';

const getOrganizationById = vi.fn();

vi.mock('@logger', () => ({ logger: { info: vi.fn() } }));
vi.mock('@services/organization.service', () => ({ getOrganizationById }));

const { assertSSOAllowedForAuthPath } = await import('./ssoGuard');

const register = (type?: string) => {
  getOrganizationById.mockResolvedValue({
    plan: type && { type, status: 'active' },
  });

  return assertSSOAllowedForAuthPath('/sso/register', {
    organizationId: 'organization',
  });
};

afterEach(() => {
  delete process.env.SELF_HOSTED;
});

describe('assertSSOAllowedForAuthPath', () => {
  it('needs a plan with SSO on Intlayer Cloud', async () => {
    await expect(register()).rejects.toThrow();
    await expect(register('PREMIUM')).rejects.toThrow();
    await expect(register('ENTERPRISE')).resolves.toBeUndefined();
    await expect(register('LIFETIME')).resolves.toBeUndefined();
  });

  it('is open on a self-hosted instance', async () => {
    process.env.SELF_HOSTED = 'true';

    await expect(register()).resolves.toBeUndefined();
  });

  it('leaves the other endpoints alone', async () => {
    await expect(
      assertSSOAllowedForAuthPath('/sign-in/sso', {})
    ).resolves.toBeUndefined();
  });
});
