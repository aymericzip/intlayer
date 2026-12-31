import { z } from 'zod/mini';
import { dateTimeSchema } from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteParams,
} from './defineRoute';
import { type ResponseData, responseDataSchema } from './responseData';

/** Value served by a flag: the arm of an experiment. */
const flagValueSchema = z.union([z.boolean(), z.string()]);

/** Lifecycle of an experiment. */
export const experimentStatusSchema = z.enum([
  'draft',
  'running',
  'paused',
  'completed',
  'archived',
]);

/** Visitors an experiment applies to; an omitted criterion matches everyone. */
export const experimentAudienceSchema = z.object({
  locales: z.optional(z.array(z.string())),
  countries: z.optional(z.array(z.string())),
  urlPatterns: z.optional(z.array(z.string())),
  devices: z.optional(z.array(z.enum(['mobile', 'desktop', 'tablet']))),
});

/** One branch of an experiment. */
export const experimentArmSchema = z.object({
  value: flagValueSchema,
  weight: z.number(),
  isControl: z.boolean(),
});

/** Conversion measured by an experiment. */
export const experimentGoalSchema = z.object({
  key: z.string(),
  kind: z.enum(['event', 'page']),
  urlPattern: z.optional(z.string()),
  metric: z.enum(['conversion', 'value']),
  isPrimary: z.boolean(),
});

/** Experiment of an environment, as returned by the API. */
export const experimentSchema = z.looseObject({
  id: z.string(),
  key: z.string(),
  name: z.string(),
  hypothesis: z.optional(z.string()),
  /** Code flag or content flag (`content:<dictionaryKey>`) the experiment drives. */
  flagKey: z.string(),
  status: experimentStatusSchema,
  arms: z.array(experimentArmSchema),
  audience: z.optional(experimentAudienceSchema),
  /** Share (0..1) of the eligible audience that enters the experiment. */
  allocation: z.number(),
  /** Mutual exclusion group. */
  layer: z.optional(z.string()),
  goals: z.array(experimentGoalSchema),
  minimumDetectableEffect: z.number(),
  maxDurationDays: z.optional(z.number()),
  startedAt: z.optional(dateTimeSchema),
  pausedAt: z.optional(dateTimeSchema),
  completedAt: z.optional(dateTimeSchema),
  winnerValue: z.optional(flagValueSchema),
  promotion: z.optional(
    z.object({
      liveAt: z.optional(dateTimeSchema),
      contentAt: z.optional(dateTimeSchema),
    })
  ),
  /** Figures shown in the list, without computing the full results. */
  summary: z.optional(
    z.object({
      exposed: z.number(),
      verdict: z.enum([
        'collecting',
        'winner',
        'no-difference',
        'inconclusive',
      ]),
    })
  ),
  /** Revision of each linked target when the experiment started. */
  contentRevisionsAtStart: z.record(z.string(), z.string()),
  projectId: z.string(),
  organizationId: z.string(),
  /** `null` for production. */
  environmentId: z.nullable(z.string()),
  creatorId: z.string(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

/** Editable fields of an experiment. */
const experimentInputShape = {
  /** Generated from the name when omitted. */
  key: z.optional(z.string()),
  name: z.string(),
  hypothesis: z.optional(z.string()),
  flagKey: z.string(),
  arms: z.array(experimentArmSchema),
  audience: z.optional(experimentAudienceSchema),
  allocation: z.number(),
  layer: z.optional(z.string()),
  goals: z.array(experimentGoalSchema),
  minimumDetectableEffect: z.number(),
  maxDurationDays: z.optional(z.number()),
};

/** Statistics of one arm. */
export const experimentArmResultSchema = z.object({
  value: flagValueSchema,
  isControl: z.boolean(),
  exposed: z.number(),
  conversions: z.number(),
  rate: z.number(),
  /** Relative lift against the control, `null` for the control itself. */
  lift: z.nullable(z.number()),
  /** 95 % credible interval of the lift. */
  liftInterval: z.nullable(z.tuple([z.number(), z.number()])),
  /** Probability that the arm beats the control. */
  probabilityBest: z.number(),
  /** Expected loss, relative to the control rate. */
  expectedLoss: z.number(),
});

/** Cumulative point of the results chart. */
export const experimentDailyPointSchema = z.object({
  date: z.string(),
  arms: z.record(
    z.string(),
    z.object({ exposed: z.number(), conversions: z.number() })
  ),
});

/** Result of an experiment for one segment (language, country, device). */
export const experimentSegmentResultSchema = z.object({
  dimension: z.enum(['locale', 'country', 'device', 'revision']),
  segment: z.string(),
  arms: z.array(experimentArmResultSchema),
});

/** Computed results of an experiment. */
export const experimentResultsSchema = z.object({
  experimentKey: z.string(),
  arms: z.array(experimentArmResultSchema),
  daily: z.array(experimentDailyPointSchema),
  segments: z.array(experimentSegmentResultSchema),
  verdict: z.object({
    state: z.enum(['collecting', 'winner', 'no-difference', 'inconclusive']),
    winnerValue: z.optional(flagValueSchema),
    /** Visitors per arm still needed, `0` once reached. */
    remainingSample: z.number(),
  }),
  /** Sample ratio mismatch: observed split differs from the weights. */
  sampleRatioMismatch: z.object({ detected: z.boolean(), pValue: z.number() }),
  /** Linked target changed since the launch. */
  contentChanged: z.object({
    detected: z.boolean(),
    targets: z.array(z.string()),
  }),
  computedAt: dateTimeSchema,
});

/** Check run before a launch. */
export const experimentPreflightSchema = z.object({
  errors: z.array(
    z.object({ code: z.string(), target: z.optional(z.string()) })
  ),
  warnings: z.array(
    z.object({
      code: z.string(),
      target: z.optional(z.string()),
      locale: z.optional(z.string()),
    })
  ),
  /** Visitors per arm needed to detect `minimumDetectableEffect`. */
  requiredSample: z.number(),
  estimatedDays: z.nullable(z.number()),
});

/** Change recorded in the history of an experiment. */
export const experimentHistoryEntrySchema = z.object({
  id: z.string(),
  at: dateTimeSchema,
  userId: z.optional(z.string()),
  kind: z.enum(['status', 'weights', 'allocation', 'content', 'promotion']),
  from: z.optional(z.string()),
  to: z.optional(z.string()),
  target: z.optional(z.string()),
});

/** Content the `content` step of a promotion could not rewrite. */
export const experimentPromotionIssueSchema = z.object({
  type: z.enum(['dictionary', 'table']),
  /** Key of the dictionary, or name of the table. */
  name: z.string(),
  recordId: z.optional(z.string()),
  reason: z.string(),
});

/** Experiment after a promotion, with what is left to promote. */
const promotedExperimentSchema = z.extend(experimentSchema, {
  promotionIssues: z.array(experimentPromotionIssueSchema),
});

const experimentKeyParamsSchema = z.object({ experimentKey: z.string() });

/** REST contract of the `/api/experiment` routes (session project and environment). */
export const experimentContract = defineRouteGroup({
  prefix: '/api/experiment',
  tag: 'Experiment',
  routes: {
    getExperiments: defineRoute({
      method: 'GET',
      path: '/',
      summary: 'List the experiments of the selected environment',
      schemas: {
        response: { 200: responseDataSchema(z.array(experimentSchema)) },
      },
    }),
    getExperiment: defineRoute({
      method: 'GET',
      path: '/:experimentKey',
      summary: 'Read an experiment',
      schemas: {
        params: experimentKeyParamsSchema,
        response: { 200: responseDataSchema(experimentSchema) },
      },
    }),
    addExperiment: defineRoute({
      method: 'POST',
      path: '/',
      summary: 'Create an experiment (draft)',
      schemas: {
        body: z.object(experimentInputShape),
        response: { 200: responseDataSchema(experimentSchema) },
      },
    }),
    updateExperiment: defineRoute({
      method: 'PUT',
      path: '/:experimentKey',
      summary: 'Update an experiment',
      schemas: {
        params: experimentKeyParamsSchema,
        body: z.partial(z.object(experimentInputShape)),
        response: { 200: responseDataSchema(experimentSchema) },
      },
    }),
    deleteExperiment: defineRoute({
      method: 'DELETE',
      path: '/:experimentKey',
      summary: 'Delete a draft or archived experiment',
      schemas: {
        params: experimentKeyParamsSchema,
        response: { 200: responseDataSchema(experimentSchema) },
      },
    }),
    transitionExperiment: defineRoute({
      method: 'POST',
      path: '/:experimentKey/:transition',
      summary: 'Start, pause, resume, complete or archive an experiment',
      schemas: {
        params: z.object({
          experimentKey: z.string(),
          transition: z.enum([
            'start',
            'pause',
            'resume',
            'complete',
            'archive',
          ]),
        }),
        response: { 200: responseDataSchema(experimentSchema) },
      },
    }),
    duplicateExperiment: defineRoute({
      method: 'POST',
      path: '/:experimentKey/duplicate',
      summary: 'Duplicate an experiment as a draft',
      schemas: {
        params: experimentKeyParamsSchema,
        response: { 200: responseDataSchema(experimentSchema) },
      },
    }),
    getExperimentResults: defineRoute({
      method: 'GET',
      path: '/:experimentKey/results',
      summary: 'Results of an experiment',
      schemas: {
        params: experimentKeyParamsSchema,
        response: { 200: responseDataSchema(experimentResultsSchema) },
      },
    }),
    deleteExperimentResults: defineRoute({
      method: 'DELETE',
      path: '/:experimentKey/results',
      summary: 'Permanently delete the results of an experiment, and keep it',
      schemas: {
        params: experimentKeyParamsSchema,
        response: { 200: responseDataSchema(experimentSchema) },
      },
    }),
    getExperimentHistory: defineRoute({
      method: 'GET',
      path: '/:experimentKey/history',
      summary: 'History of an experiment',
      schemas: {
        params: experimentKeyParamsSchema,
        response: {
          200: responseDataSchema(z.array(experimentHistoryEntrySchema)),
        },
      },
    }),
    preflightExperiment: defineRoute({
      method: 'POST',
      path: '/preflight',
      summary: 'Check an experiment before its launch',
      schemas: {
        body: z.object(experimentInputShape),
        response: { 200: responseDataSchema(experimentPreflightSchema) },
      },
    }),
    promoteExperiment: defineRoute({
      method: 'POST',
      path: '/:experimentKey/promote',
      summary:
        'Promote the winner: live (flag value) or content (default entry)',
      schemas: {
        params: experimentKeyParamsSchema,
        body: z.object({
          step: z.enum(['live', 'content']),
          winnerValue: z.optional(flagValueSchema),
          keepVariant: z.optional(z.boolean()),
        }),
        response: { 200: responseDataSchema(promotedExperimentSchema) },
      },
    }),
  },
});

/** Route definitions of the `/api/experiment` group, by name. */
export type ExperimentRoutes = (typeof experimentContract)['routes'];

export type ExperimentAPI = z.output<typeof experimentSchema>;
export type PromotedExperimentAPI = z.output<typeof promotedExperimentSchema>;
export type ExperimentPromotionIssue = z.output<
  typeof experimentPromotionIssueSchema
>;
export type ExperimentStatus = z.output<typeof experimentStatusSchema>;
export type ExperimentArm = z.output<typeof experimentArmSchema>;
export type ExperimentGoal = z.output<typeof experimentGoalSchema>;
export type ExperimentAudience = z.output<typeof experimentAudienceSchema>;
export type ExperimentArmResult = z.output<typeof experimentArmResultSchema>;
export type ExperimentResults = z.output<typeof experimentResultsSchema>;
export type ExperimentPreflight = z.output<typeof experimentPreflightSchema>;
export type ExperimentHistoryEntry = z.output<
  typeof experimentHistoryEntrySchema
>;
export type ExperimentTransition = RouteParams<
  ExperimentRoutes['transitionExperiment']
>['transition'];

export type GetExperimentsResult = ResponseData<ExperimentAPI[]>;
export type GetExperimentParams = RouteParams<
  ExperimentRoutes['getExperiment']
>;
export type GetExperimentResult = ResponseData<ExperimentAPI>;
export type AddExperimentBody = RouteBodyInput<
  ExperimentRoutes['addExperiment']
>;
export type AddExperimentResult = ResponseData<ExperimentAPI>;
export type UpdateExperimentParams = RouteParams<
  ExperimentRoutes['updateExperiment']
>;
export type UpdateExperimentBody = RouteBodyInput<
  ExperimentRoutes['updateExperiment']
>;
export type UpdateExperimentResult = ResponseData<ExperimentAPI>;
export type DeleteExperimentParams = RouteParams<
  ExperimentRoutes['deleteExperiment']
>;
export type DeleteExperimentResult = ResponseData<ExperimentAPI>;
export type TransitionExperimentParams = RouteParams<
  ExperimentRoutes['transitionExperiment']
>;
export type TransitionExperimentResult = ResponseData<ExperimentAPI>;
export type DuplicateExperimentParams = RouteParams<
  ExperimentRoutes['duplicateExperiment']
>;
export type DuplicateExperimentResult = ResponseData<ExperimentAPI>;
export type GetExperimentResultsParams = RouteParams<
  ExperimentRoutes['getExperimentResults']
>;
export type GetExperimentResultsResult = ResponseData<ExperimentResults>;
export type DeleteExperimentResultsParams = RouteParams<
  ExperimentRoutes['deleteExperimentResults']
>;
export type DeleteExperimentResultsResult = ResponseData<ExperimentAPI>;
export type GetExperimentHistoryParams = RouteParams<
  ExperimentRoutes['getExperimentHistory']
>;
export type GetExperimentHistoryResult = ResponseData<ExperimentHistoryEntry[]>;
export type PreflightExperimentBody = RouteBodyInput<
  ExperimentRoutes['preflightExperiment']
>;
export type PreflightExperimentResult = ResponseData<ExperimentPreflight>;
export type PromoteExperimentParams = RouteParams<
  ExperimentRoutes['promoteExperiment']
>;
export type PromoteExperimentBody = RouteBodyInput<
  ExperimentRoutes['promoteExperiment']
>;
export type PromoteExperimentResult = ResponseData<PromotedExperimentAPI>;
