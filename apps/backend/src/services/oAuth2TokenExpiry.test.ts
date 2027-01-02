import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';
import type { OAuth2Token } from '@/types/oAuth2.types';
import type { UserAPI } from '@/types/user.types';

const DAY_MS = 24 * 60 * 60 * 1000;
const userId = new Types.ObjectId();
const user = { id: userId, _id: userId, email: 'user@example.com' };
const project = {
  id: 'project',
  organizationId: 'organization',
  oAuth2Access: [{ clientId: 'client', clientSecret: 'secret', userId }],
};

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@schemas/project.schema', () => ({
  ProjectModel: { findOne: async () => project },
}));
vi.mock('./organization.service', () => ({
  getOrganizationById: async () => ({ id: 'organization' }),
}));
vi.mock('./user.service', () => ({ getUserById: async () => user }));

const { extendOAuth2AccessToken, getAccessToken, saveToken } =
  await import('./oAuth2.service');

const { OAuth2AccessTokenModel } = await import('@schemas/oAuth2.schema');

const storeToken = (dates: { accessTokenExpiresAt?: Date; createdAt: Date }) =>
  vi.spyOn(OAuth2AccessTokenModel, 'findOne').mockResolvedValue({
    accessToken: 'token',
    clientId: 'client',
    userId,
    ...dates,
  } as never);

const inDays = (days: number) => new Date(Date.now() + days * DAY_MS);

/** Remaining days of the token served for a request. */
const readRemainingDays = async () => {
  const token = await getAccessToken('token');

  if (!token) return token;

  return Math.round(
    ((token.accessTokenExpiresAt as Date).getTime() - Date.now()) / DAY_MS
  );
};

beforeEach(() => {
  vi.spyOn(OAuth2AccessTokenModel, 'updateOne').mockResolvedValue({
    matchedCount: 1,
  } as never);
  vi.spyOn(OAuth2AccessTokenModel, 'create').mockResolvedValue({
    clientId: 'client',
  } as never);
});

describe('expiry of the access tokens', () => {
  it('stores the expiry in a field of the schema, and returns it', async () => {
    const accessTokenExpiresAt = inDays(7);
    const savedToken = await saveToken(
      { accessToken: 'token', accessTokenExpiresAt } as OAuth2Token,
      { id: 'client', grants: [] },
      user as unknown as UserAPI
    );

    expect(OAuth2AccessTokenModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ accessTokenExpiresAt })
    );
    expect(
      OAuth2AccessTokenModel.schema.path('accessTokenExpiresAt')
    ).toBeDefined();
    expect(savedToken).toMatchObject({ accessTokenExpiresAt });
  });

  it('never extends an expired token', async () => {
    storeToken({ accessTokenExpiresAt: inDays(-1), createdAt: inDays(-8) });

    expect(await readRemainingDays()).toBe(-1);
    expect(OAuth2AccessTokenModel.updateOne).not.toHaveBeenCalled();
  });

  it('extends a token used on its last day', async () => {
    storeToken({ accessTokenExpiresAt: inDays(0.5), createdAt: inDays(-6.5) });

    expect(await readRemainingDays()).toBe(7);
    expect(OAuth2AccessTokenModel.updateOne).toHaveBeenCalledTimes(1);
  });

  it('counts from the creation for a token without stored expiry', async () => {
    storeToken({ createdAt: inDays(-3) });
    expect(await readRemainingDays()).toBe(4);

    storeToken({ createdAt: inDays(-30) });
    expect(await readRemainingDays()).toBe(-23);
    expect(OAuth2AccessTokenModel.updateOne).not.toHaveBeenCalled();
  });

  it('reports that no valid token was extended', async () => {
    vi.spyOn(OAuth2AccessTokenModel, 'updateOne').mockResolvedValue({
      matchedCount: 0,
    } as never);

    expect(await extendOAuth2AccessToken('token')).toBe(false);
  });
});
