import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const {
  rollupModel,
  visitorModel,
  shortTermModel,
  liveModel,
  transitionModel,
  journeyModel,
  participantModel,
  goalModel,
} = vi.hoisted(() => {
  const createModel = () => ({ deleteMany: vi.fn(), updateMany: vi.fn() });

  return {
    rollupModel: createModel(),
    visitorModel: createModel(),
    shortTermModel: createModel(),
    liveModel: createModel(),
    transitionModel: createModel(),
    journeyModel: createModel(),
    participantModel: createModel(),
    goalModel: createModel(),
  };
});

vi.mock('@schemas/analyticsEvent.schema', () => ({
  AnalyticsRollupModel: rollupModel,
  AnalyticsVisitorModel: visitorModel,
  AnalyticsShortTermRollupModel: shortTermModel,
  AnalyticsLiveActivityModel: liveModel,
  AnalyticsPageTransitionModel: transitionModel,
}));
vi.mock('@schemas/analyticsExperiment.schema', () => ({
  AnalyticsExperimentParticipantModel: participantModel,
  AnalyticsExperimentGoalModel: goalModel,
}));
vi.mock('@schemas/analyticsFunnel.schema', () => ({
  AnalyticsJourneyModel: journeyModel,
}));

const { deleteAnalyticsData, deleteExperimentResults } =
  await import('./analyticsDeletion.service');

const projectId = new Types.ObjectId();

const models = [
  rollupModel,
  visitorModel,
  shortTermModel,
  liveModel,
  transitionModel,
  journeyModel,
  participantModel,
  goalModel,
];

describe('deleteAnalyticsData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deletes the page views and the visits, not the other counters', async () => {
    await deleteAnalyticsData(projectId, ['audience']);

    expect(rollupModel.deleteMany.mock.calls).toEqual([
      [{ projectId, type: 'page_view' }],
    ]);
    for (const model of [
      visitorModel,
      shortTermModel,
      liveModel,
      transitionModel,
      journeyModel,
    ]) {
      expect(model.deleteMany.mock.calls).toEqual([[{ projectId }]]);
    }
    expect(participantModel.deleteMany).not.toHaveBeenCalled();
    expect(goalModel.deleteMany).not.toHaveBeenCalled();
  });

  it('removes the goals of the visits without deleting the visits', async () => {
    await deleteAnalyticsData(projectId, ['signals']);

    expect(rollupModel.deleteMany.mock.calls).toEqual([
      [{ projectId, type: 'conversion', experimentKey: null }],
    ]);
    expect(journeyModel.updateMany.mock.calls).toEqual([
      [
        { projectId, 'steps.type': 'goal' },
        { $pull: { steps: { type: 'goal' } } },
      ],
    ]);
    expect(journeyModel.deleteMany).not.toHaveBeenCalled();
  });

  it('keeps the exposures of the experiments with the content', async () => {
    await deleteAnalyticsData(projectId, ['content']);

    expect(rollupModel.deleteMany.mock.calls).toEqual([
      [{ projectId, type: 'content_exposure', experimentKey: null }],
    ]);
  });

  it('limits every deletion to the project, each dataset once', async () => {
    await deleteAnalyticsData(projectId, [
      'audience',
      'audience',
      'signals',
      'content',
      'experiments',
    ]);

    expect(rollupModel.deleteMany).toHaveBeenCalledTimes(4);
    for (const { deleteMany, updateMany } of models) {
      for (const [filter] of [
        ...deleteMany.mock.calls,
        ...updateMany.mock.calls,
      ]) {
        expect(filter).toMatchObject({ projectId });
      }
    }
  });
});

describe('deleteExperimentResults', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('resets one experiment only', async () => {
    await deleteExperimentResults(projectId, 'cta-copy');

    for (const model of [participantModel, goalModel, rollupModel]) {
      expect(model.deleteMany.mock.calls).toEqual([
        [{ projectId, experimentKey: 'cta-copy' }],
      ]);
    }
  });

  it('resets every experiment without a key, and nothing else', async () => {
    await deleteExperimentResults(projectId);

    expect(rollupModel.deleteMany.mock.calls).toEqual([
      [{ projectId, experimentKey: { $ne: null } }],
    ]);
  });
});
