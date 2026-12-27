import { beforeEach, describe, expect, it, vi } from 'bun:test';

const { distinct, updateMany, aggregate, updateOne } = vi.hoisted(() => ({
  distinct: vi.fn(),
  updateMany: vi.fn(async () => undefined),
  aggregate: vi.fn(),
  updateOne: vi.fn(async () => ({ matchedCount: 1 })),
}));

vi.mock('@schemas/aiCreditUsage.schema', () => ({
  AICreditUsageModel: { distinct, updateMany, aggregate },
}));

vi.mock('@schemas/organization.schema', () => ({
  OrganizationModel: { updateOne },
}));

import { Types } from 'mongoose';
import { refundUserAICredits } from './aiCredit.service';

const DEMO_USER_ID = new Types.ObjectId();
const ORGANIZATION_ID = new Types.ObjectId();
const NOW = new Date('2026-12-26T10:00:00Z');

describe('refundUserAICredits', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('frees the calls of the user and keeps those of the other members', async () => {
    distinct.mockResolvedValue([ORGANIZATION_ID]);
    aggregate.mockResolvedValue([{ creditTokens: 1_200 }]);

    await refundUserAICredits(String(DEMO_USER_ID), NOW);

    expect(updateMany).toHaveBeenCalledWith(
      { userId: DEMO_USER_ID, isBilled: { $ne: false } },
      { $set: { isBilled: false, isFree: true } }
    );
    expect(updateOne).toHaveBeenCalledWith(
      { _id: ORGANIZATION_ID },
      {
        $set: { aiCreditUsage: { periodKey: '2026-12', usedTokens: 1_200 } },
      }
    );
  });

  it('leaves the counters untouched once every call is free', async () => {
    distinct.mockResolvedValue([]);

    await refundUserAICredits(String(DEMO_USER_ID), NOW);

    expect(updateMany).not.toHaveBeenCalled();
    expect(updateOne).not.toHaveBeenCalled();
  });
});
