import { experimentContract } from '@intlayer/backend-contract/experiment';
import { z } from 'zod/mini';
import type { APIToolsOptions } from './apiAuth';
import type { McpServer } from './docs';
import {
  additive,
  createAPIToolRegistrar,
  destructive,
  readOnly,
} from './registerAPITool';

const { routes } = experimentContract;
const experimentKeyShape = routes.getExperiment.schemas.params.shape;
const experimentShape = routes.addExperiment.schemas.body.shape;

/** How to fill the fields of an experiment, shared with the dashboard chat. */
export const EXPERIMENT_FIELDS_GUIDE: string =
  'Each arm serves one allowed value of the flag; exactly one arm has `isControl: true` (the value served today) and weights are relative (`1` each for an equal split). `allocation` is the share of visitors entering the test, from 0 to 1 (default to 1). `minimumDetectableEffect` is the relative lift to detect (default to 0.05 for 5 %). Goals: exactly one has `isPrimary: true`; `kind: "event"` measures `trackGoal(key)` called by the app, `kind: "page"` a visit of `urlPattern`.';

/**
 * Registers the experiment (A/B test) tools, scoped to the project and
 * environment of the caller. Reads need `experiment:read`, writes
 * `experiment:write`. An agent prepares drafts and reads results: launching an
 * experiment and promoting its winner stay a human decision, in the dashboard.
 *
 * @param server - MCP server.
 * @param options - Tool loader options.
 */
export const loadExperimentTools = (
  server: McpServer,
  options: APIToolsOptions = {}
): void => {
  const register = createAPIToolRegistrar(server, options);

  register(
    'intlayer-experiment-list',
    'List the experiments (A/B tests) of the selected environment with their flag, arms, goals and status.',
    {},
    readOnly,
    (api) => api.experiment.getExperiments()
  );

  register(
    'intlayer-experiment-results',
    'Read the results of an experiment: exposures, conversion rate and lift of each arm, and the verdict.',
    experimentKeyShape,
    readOnly,
    (api, { experimentKey }) =>
      api.experiment.getExperimentResults(experimentKey)
  );

  register(
    'intlayer-experiment-preflight',
    `Check an experiment without saving it: what blocks its launch (\`errors\`), what to watch (\`warnings\`), the visitors needed per arm and the estimated duration. ${EXPERIMENT_FIELDS_GUIDE}`,
    experimentShape,
    readOnly,
    (api, body) => api.experiment.preflightExperiment(body)
  );

  register(
    'intlayer-experiment-create',
    `Create an experiment (A/B test) on an existing flag (see intlayer-flag-list), as a draft: nothing is served until the user starts it from the dashboard (/experiments/<key>). ${EXPERIMENT_FIELDS_GUIDE} Run intlayer-experiment-preflight first.`,
    experimentShape,
    additive,
    (api, body) => api.experiment.addExperiment(body)
  );

  register(
    'intlayer-experiment-update',
    `Update the supplied fields of an experiment; \`arms\` and \`goals\` replace the whole list. Once started, its flag and arms are frozen and its allocation can only grow. ${EXPERIMENT_FIELDS_GUIDE}`,
    {
      // The key identifies the experiment and never changes
      ...z.omit(routes.updateExperiment.schemas.body, { key: true }).shape,
      ...routes.updateExperiment.schemas.params.shape,
    },
    destructive,
    (api, { experimentKey, ...body }) =>
      api.experiment.updateExperiment(experimentKey, body)
  );
};
