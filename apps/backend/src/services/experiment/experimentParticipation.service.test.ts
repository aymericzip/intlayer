import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';
import type { IncomingAnalyticsEvent } from '@/types/analytics.types';

const { participantModel, goalModel } = vi.hoisted(() => ({
  participantModel: { bulkWrite: vi.fn(), find: vi.fn() },
  goalModel: { bulkWrite: vi.fn() },
}));

vi.mock('@schemas/analyticsExperiment.schema', () => ({
  AnalyticsExperimentParticipantModel: participantModel,
  AnalyticsExperimentGoalModel: goalModel,
}));

const { attributeGoals, hashVisitorId, recordExperimentActivity } =
  await import('./experimentParticipation.service');

const projectId = new Types.ObjectId();

const exposure = (t: number, url = '/pricing'): IncomingAnalyticsEvent => ({
  type: 'content_exposure',
  t,
  url,
  locale: 'en',
  dictionaryKey: 'cta-copy',
  keyPath: '',
  nodeType: 'experiment',
  experimentKey: 'cta-copy',
  variant: 'urgent',
});

const goal = (t: number, value?: number): IncomingAnalyticsEvent => ({
  type: 'conversion',
  t,
  url: '/checkout',
  locale: 'en',
  goal: 'signup',
  value,
});

const participation = {
  experimentKey: 'cta-copy',
  variant: 'urgent',
  locale: 'en',
  firstExposedAt: new Date(1_000),
};

describe('hashVisitorId', () => {
  it('never stores the visitor id itself', () => {
    expect(hashVisitorId('visitor-1')).toMatch(/^[0-9a-f]{64}$/);
    expect(hashVisitorId('visitor-1')).toBe(hashVisitorId('visitor-1'));
  });
});

describe('attributeGoals', () => {
  it('attributes a goal to the experiments entered before it, on any page', () => {
    expect(
      attributeGoals(
        [goal(500), goal(2_000), { ...goal(3_000), experimentKey: 'legacy' }],
        [participation]
      )
    ).toEqual([{ ...goal(2_000), participation }]);
  });
});

describe('recordExperimentActivity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    participantModel.find.mockReturnValue({
      lean: async () => [participation],
    });
  });

  it('records the participation, the page and the goal, and returns the attributed goal', async () => {
    const attributed = await recordExperimentActivity(projectId, 'visitor-1', [
      exposure(1_000),
      goal(2_000, 30),
    ]);

    expect(participantModel.bulkWrite).toHaveBeenCalledTimes(1);
    expect(goalModel.bulkWrite.mock.calls[0]?.[0]).toEqual([
      expect.objectContaining({
        updateOne: expect.objectContaining({
          filter: expect.objectContaining({ kind: 'page', name: '/pricing' }),
        }),
      }),
      expect.objectContaining({
        updateOne: expect.objectContaining({
          filter: expect.objectContaining({ kind: 'event', name: 'signup' }),
          update: expect.objectContaining({
            $inc: { count: 1, valueSum: 30 },
          }),
        }),
      }),
    ]);
    expect(attributed).toEqual([
      { ...goal(2_000, 30), experimentKey: 'cta-copy', variant: 'urgent' },
    ]);
  });

  it('does nothing for a batch without experiment activity', async () => {
    expect(
      await recordExperimentActivity(projectId, 'visitor-1', [
        { type: 'page_view', t: 1_000, url: '/', locale: 'en' },
      ])
    ).toEqual([]);
    expect(participantModel.find).not.toHaveBeenCalled();
  });
});
