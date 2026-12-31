import type { AnalyticsDataset } from '@intlayer/backend-contract/analytics';
import {
  AnalyticsLiveActivityModel,
  AnalyticsPageTransitionModel,
  AnalyticsRollupModel,
  AnalyticsShortTermRollupModel,
  AnalyticsVisitorModel,
} from '@schemas/analyticsEvent.schema';
import {
  AnalyticsExperimentGoalModel,
  AnalyticsExperimentParticipantModel,
} from '@schemas/analyticsExperiment.schema';
import { AnalyticsJourneyModel } from '@schemas/analyticsFunnel.schema';
import type { Types } from 'mongoose';

/** Page views, visitors and navigations, with the visits the funnels read. */
const deleteAudience = async (projectId: Types.ObjectId): Promise<void> => {
  await Promise.all([
    AnalyticsRollupModel.deleteMany({ projectId, type: 'page_view' }),
    AnalyticsVisitorModel.deleteMany({ projectId }),
    AnalyticsShortTermRollupModel.deleteMany({ projectId }),
    AnalyticsLiveActivityModel.deleteMany({ projectId }),
    AnalyticsPageTransitionModel.deleteMany({ projectId }),
    AnalyticsJourneyModel.deleteMany({ projectId }),
  ]);
};

/**
 * Goals sent with `track()`, from the counters and the visits. Those attributed
 * to an experiment belong to its results.
 */
const deleteSignals = async (projectId: Types.ObjectId): Promise<void> => {
  await Promise.all([
    AnalyticsRollupModel.deleteMany({
      projectId,
      type: 'conversion',
      // Also matches the counters without the field
      experimentKey: null,
    }),
    AnalyticsJourneyModel.updateMany(
      { projectId, 'steps.type': 'goal' },
      { $pull: { steps: { type: 'goal' } } }
    ),
  ]);
};

/** Exposures of the content, but those of the experiments. */
const deleteContent = async (projectId: Types.ObjectId): Promise<void> => {
  await AnalyticsRollupModel.deleteMany({
    projectId,
    type: 'content_exposure',
    experimentKey: null,
  });
};

/**
 * Deletes the results of one experiment, or of every experiment. The
 * experiments themselves are kept. The counters know the key only, not the
 * environment: experiments sharing a key are reset together.
 *
 * @param projectId - The project.
 * @param experimentKey - Experiment to reset, all of them when omitted.
 */
export const deleteExperimentResults = async (
  projectId: Types.ObjectId,
  experimentKey?: string
): Promise<void> => {
  const filter = { projectId, ...(experimentKey && { experimentKey }) };

  await Promise.all([
    AnalyticsExperimentParticipantModel.deleteMany(filter),
    AnalyticsExperimentGoalModel.deleteMany(filter),
    AnalyticsRollupModel.deleteMany({
      projectId,
      experimentKey: experimentKey ?? { $ne: null },
    }),
  ]);
};

const DATASET_DELETIONS: Record<
  AnalyticsDataset,
  (projectId: Types.ObjectId) => Promise<void>
> = {
  audience: deleteAudience,
  signals: deleteSignals,
  content: deleteContent,
  experiments: (projectId) => deleteExperimentResults(projectId),
};

/**
 * Permanently deletes collected analytics data of a project, in all its
 * environments. The saved funnels and the experiments are kept.
 *
 * @param projectId - The project.
 * @param datasets - Data to delete.
 */
export const deleteAnalyticsData = async (
  projectId: Types.ObjectId,
  datasets: AnalyticsDataset[]
): Promise<void> => {
  await Promise.all(
    [...new Set(datasets)].map((dataset) =>
      DATASET_DELETIONS[dataset](projectId)
    )
  );
};
