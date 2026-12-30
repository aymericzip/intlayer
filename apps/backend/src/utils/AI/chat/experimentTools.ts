import { sendFlagUpdate } from '@controllers/eventListener.controller';
import type { Tool } from '@intlayer/ai';
import { tool } from '@intlayer/ai';
import { experimentContract } from '@intlayer/backend-contract/experiment';
import { EXPERIMENT_FIELDS_GUIDE } from '@intlayer/mcp/tools';
import * as experimentService from '@services/experiment/experiment.service';
import {
  createLaunchGuard,
  preflightExperiment,
} from '@services/experiment/experimentPreflight.service';
import { getExperimentResults } from '@services/experiment/experimentResults.service';
import { type FlagScope, getFlagByKey } from '@services/flag.service';
import { mapExperimentToAPI } from '@utils/mapper/experiment';
import { mapFlagToAPI } from '@utils/mapper/flag';
import { z } from 'zod/mini';
import type { ExperimentDocument } from '@/types/experiment.types';
import type { FeatureToolsContext } from './flagTools';
import { formatDiff } from './formatDiff';
import { shapeToJsonSchema } from './mcpInProcessTools';
import { runTool } from './toolHelpers';

const { routes } = experimentContract;

const experimentKeySchema = routes.getExperiment.schemas.params;
const addExperimentSchema = routes.addExperiment.schemas.body;
const transitionExperimentSchema = routes.transitionExperiment.schemas.params;
/** The key identifies the experiment and never changes. */
const updateExperimentSchema = z.object({
  ...z.omit(routes.updateExperiment.schemas.body, { key: true }).shape,
  ...experimentKeySchema.shape,
});

/**
 * Page of the dashboard showing an experiment.
 *
 * @param key - Key of the experiment.
 */
const getExperimentPath = (key: string): string =>
  `/experiments/${encodeURIComponent(key)}`;

/**
 * Chat tools of the experiments (A/B tests) of the session environment. Each
 * write opens the page of the experiment. Promoting a winner and deleting an
 * experiment stay in the dashboard.
 *
 * @param context - Session of the chat and actions on the dashboard.
 */
export const createExperimentTools = ({
  getContext,
  showPage,
  createChangeTool,
}: FeatureToolsContext): Record<string, Tool<any, any>> => {
  /** Pushes the flag changed with an experiment to `intlayer live`. */
  const publishFlagChange = (
    changedFlag: experimentService.ExperimentChange['changedFlag']
  ): void => {
    if (!changedFlag) return;

    sendFlagUpdate({ flags: [mapFlagToAPI(changedFlag)], status: 'UPDATED' });
  };

  /** Shows a written experiment and returns it with what blocks its launch. */
  const presentExperiment = async (
    scope: FlagScope,
    experiment: ExperimentDocument
  ) => {
    showPage(getExperimentPath(experiment.key));

    return {
      experiment: mapExperimentToAPI(experiment),
      preflight: await preflightExperiment(scope, experiment, experiment.key),
    };
  };

  return {
    list_experiments: tool({
      description:
        'List the experiments (A/B tests) of the current environment with their flag, arms, goals and status.',
      inputSchema: shapeToJsonSchema({}),
      execute: async (): Promise<string> =>
        runTool(async () => {
          const { scope, assertPermission } = getContext();

          assertPermission('experiment:read');

          return (await experimentService.findExperiments(scope)).map(
            mapExperimentToAPI
          );
        }),
    }),

    get_experiment_results: tool({
      description:
        'Read an experiment and its results: exposures, conversion rate and lift of each arm, and the verdict.',
      inputSchema: shapeToJsonSchema(experimentKeySchema.shape),
      execute: async (params): Promise<string> =>
        runTool(async () => {
          const { scope, assertPermission } = getContext();

          assertPermission('experiment:read');

          const { experimentKey } = experimentKeySchema.parse(params);
          const experiment = await experimentService.getExperimentByKey(
            scope,
            experimentKey
          );
          const flag = await getFlagByKey(scope, experiment.flagKey).catch(
            () => undefined
          );
          // The daily points only feed the chart of the dashboard
          const { daily: _daily, ...results } = await getExperimentResults(
            scope,
            experiment,
            flag ? await experimentService.getContentRevisions(scope, flag) : {}
          );

          return { experiment: mapExperimentToAPI(experiment), results };
        }),
    }),

    create_experiment: createChangeTool(
      'create_experiment',
      `Create an experiment (A/B test) on an existing flag, as a draft: nothing is served until it starts. ${EXPERIMENT_FIELDS_GUIDE} Returns the checks run before a launch (\`preflight\`): its errors block the start. Opens the page of the experiment.`,
      addExperimentSchema.shape,
      (fields) => {
        const { scope, session, assertPermission } = getContext();

        assertPermission('experiment:write');

        return {
          preview: { diff: formatDiff(undefined, fields) },
          apply: async () =>
            presentExperiment(
              scope,
              await experimentService.createExperiment(
                scope,
                fields as experimentService.ExperimentInput,
                session.user.id
              )
            ),
        };
      }
    ),

    update_experiment: createChangeTool(
      'update_experiment',
      `Update the supplied fields of an experiment; \`arms\` and \`goals\` replace the whole list. Once started, its flag and arms are frozen and its allocation can only grow. ${EXPERIMENT_FIELDS_GUIDE} Opens the page of the experiment.`,
      updateExperimentSchema.shape,
      async ({ experimentKey, ...fields }) => {
        const { scope, session, assertPermission } = getContext();

        assertPermission('experiment:write');

        const current = mapExperimentToAPI(
          await experimentService.getExperimentByKey(scope, experimentKey)
        );

        return {
          preview: { diff: formatDiff(current, { ...current, ...fields }) },
          apply: async () => {
            const { experiment, changedFlag } =
              await experimentService.updateExperiment(
                scope,
                experimentKey,
                fields as Partial<experimentService.ExperimentInput>,
                session.user.id
              );

            publishFlagChange(changedFlag);

            return presentExperiment(scope, experiment);
          },
        };
      }
    ),

    transition_experiment: createChangeTool(
      'transition_experiment',
      'Start, pause, resume, complete or archive an experiment. `start` splits real visitors between the arms: only call it when the user explicitly asked to launch. Opens the page of the experiment.',
      transitionExperimentSchema.shape,
      async ({ experimentKey, transition }) => {
        const { scope, session, assertPermission } = getContext();

        assertPermission('experiment:write');

        const { key, name, status } =
          await experimentService.getExperimentByKey(scope, experimentKey);
        const current = { key, name, status };

        return {
          preview: {
            diff: formatDiff(current, {
              ...current,
              status: experimentService.TRANSITIONS[transition].to,
            }),
          },
          apply: async () => {
            await experimentService.assertExperimentAllowance(
              session.organization,
              transition
            );

            const { experiment, changedFlag } =
              await experimentService.transitionExperiment(
                scope,
                experimentKey,
                transition,
                session.user.id,
                createLaunchGuard(scope)
              );

            publishFlagChange(changedFlag);
            showPage(getExperimentPath(experiment.key));

            return mapExperimentToAPI(experiment);
          },
        };
      }
    ),
  };
};
