import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import type { Experiment, ExperimentAPI } from '@/types/experiment.types';

/**
 * Maps an experiment to an API response, without its history.
 *
 * @param experiment - The experiment to map.
 */
export const mapExperimentToAPI = (
  experiment: Experiment | ExperimentAPI
): ExperimentAPI => {
  const { history: _history, ...experimentObject } =
    ensureMongoDocumentToObject(experiment) as unknown as Experiment;

  return {
    ...experimentObject,
    id: String(experimentObject.id),
    projectId: String(experimentObject.projectId),
    organizationId: String(experimentObject.organizationId),
    environmentId: experimentObject.environmentId
      ? String(experimentObject.environmentId)
      : null,
    creatorId: String(experimentObject.creatorId),
    contentRevisionsAtStart: experimentObject.contentRevisionsAtStart ?? {},
  } as unknown as ExperimentAPI;
};

/**
 * Maps a list of experiments to an API response.
 *
 * @param experiments - The experiments to map.
 */
export const mapExperimentsToAPI = (
  experiments: (Experiment | ExperimentAPI)[]
): ExperimentAPI[] => experiments.map(mapExperimentToAPI);
