import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const state = vi.hoisted(() => ({
  usage: { usedBytes: 0, assetsBytes: 0, alertLevel: 0 },
  sentEmails: [] as string[],
}));

vi.mock('@schemas/databaseAccess.schema', () => ({
  DatabaseStorageUsageModel: {
    findOne: () => ({ lean: async () => state.usage }),
    updateOne: vi.fn(
      async (
        filter: { alertLevel?: { $lt: number } },
        update: { $set: { alertLevel: number } }
      ) => {
        if (
          filter.alertLevel &&
          state.usage.alertLevel >= filter.alertLevel.$lt
        ) {
          return { modifiedCount: 0 };
        }

        state.usage.alertLevel = update.$set.alertLevel;

        return { modifiedCount: 1 };
      }
    ),
  },
}));

vi.mock('@schemas/user.schema', () => ({
  UserModel: {
    find: () => ({
      lean: async () => [{ email: 'admin@example.com', name: 'Admin' }],
    }),
  },
}));

vi.mock('@services/email.service', () => ({
  sendEmail: vi.fn(async ({ type }: { type: string }) => {
    state.sentEmails.push(type);
  }),
}));

vi.mock('@services/asset.service', () => ({
  getOrganizationAssetsBytes: async () => 0,
}));

const { getAlertLevel, notifyStorageThreshold } =
  await import('./databaseStorageReconciliation.service');

/** Organization on the plan with a 100 MB limit. */
const organization = {
  id: new Types.ObjectId().toHexString(),
  name: 'Acme',
  adminsIds: [new Types.ObjectId()],
  plan: { type: 'PREMIUM' } as never,
};

beforeEach(() => {
  state.usage = { usedBytes: 0, assetsBytes: 0, alertLevel: 0 };
  state.sentEmails = [];
});

describe('getAlertLevel', () => {
  it('warns from 80 % and at the limit, never without a limit', () => {
    expect(getAlertLevel(79, 100)).toBe(0);
    expect(getAlertLevel(80, 100)).toBe(80);
    expect(getAlertLevel(100, 100)).toBe(100);
    expect(getAlertLevel(1_000, null)).toBe(0);
  });
});

describe('notifyStorageThreshold', () => {
  it('warns once per threshold, assets included, and again after space is freed', async () => {
    vi.spyOn(
      await import('./databaseStorage.service'),
      'getStorageLimitBytes'
    ).mockReturnValue(100);

    state.usage.usedBytes = 60;
    state.usage.assetsBytes = 25;
    expect(await notifyStorageThreshold(organization)).toBe(80);
    expect(await notifyStorageThreshold(organization)).toBeNull();

    state.usage.usedBytes = 80;
    expect(await notifyStorageThreshold(organization)).toBe(100);

    state.usage.usedBytes = 10;
    expect(await notifyStorageThreshold(organization)).toBeNull();
    expect(state.usage.alertLevel).toBe(0);

    state.usage.usedBytes = 70;
    expect(await notifyStorageThreshold(organization)).toBe(80);
    expect(state.sentEmails).toEqual([
      'databaseStorageWarning',
      'databaseStorageReached',
      'databaseStorageWarning',
    ]);
  });
});
