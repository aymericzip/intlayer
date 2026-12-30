import { z } from 'zod/mini';
import {
  SESSION_ATTRIBUTE_MAX_LENGTH,
  visitorFilterSchema,
} from './analyticsVisitors';
import { dateTimeSchema, objectIdSchema } from './common';

/** Most steps a funnel can have. */
export const FUNNEL_MAX_STEPS = 10;

/** Most pages and signals one step can accept. */
export const FUNNEL_MAX_TARGETS_PER_STEP = 20;

/** Longest name of a funnel. */
export const FUNNEL_NAME_MAX_LENGTH = 80;

/** Most funnels a project can save. */
export const FUNNEL_MAX_PER_PROJECT = 100;

/** Page or signal a step waits for. */
export const funnelTargetSchema = z.object({
  type: z.enum(['page', 'goal']),
  /**
   * Pathname without its locale prefix (`/pricing` covers `/fr/pricing`),
   * where `*` matches any characters, or name of a `track()` goal.
   */
  value: z.string().check(z.minLength(1), z.maxLength(512)),
});

/** Step of a funnel, reached with any of its targets. */
export const funnelStepSchema = z.object({
  id: z.string().check(z.minLength(1), z.maxLength(64)),
  targets: z
    .array(funnelTargetSchema)
    .check(z.minLength(1), z.maxLength(FUNNEL_MAX_TARGETS_PER_STEP)),
});

/** Steps of a funnel, in the order the visitors take them. */
const funnelStepsSchema = z
  .array(funnelStepSchema)
  .check(z.minLength(1), z.maxLength(FUNNEL_MAX_STEPS));

/** Content of a saved funnel. */
export const funnelInputSchema = z.object({
  name: z
    .string()
    .check(z.trim(), z.minLength(1), z.maxLength(FUNNEL_NAME_MAX_LENGTH)),
  steps: funnelStepsSchema,
});

/** Funnel saved in a project. */
export const funnelSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  name: z.string(),
  steps: z.array(funnelStepSchema),
  creatorId: z.optional(z.string()),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const funnelParamsSchema = z.object({ funnelId: objectIdSchema });

/** Windows a funnel can be read over: visits are kept 90 days. */
export const funnelRangeSchema = z.enum(['7d', '30d', '90d']);

/** Visits a report is limited to. */
export const funnelSegmentSchema = z.object({
  dimension: z.enum(['locale', 'country', 'attribute']),
  /** Name of the attribute of the user, for the `attribute` dimension. */
  name: z.optional(z.string().check(z.maxLength(SESSION_ATTRIBUTE_MAX_LENGTH))),
  key: z.string().check(z.maxLength(SESSION_ATTRIBUTE_MAX_LENGTH)),
});

export const funnelReportRequestSchema = z.object({
  steps: funnelStepsSchema,
  range: funnelRangeSchema,
  /** Limits `steps` to a language, a country or an attribute; the breakdowns stay whole. */
  segment: z.optional(funnelSegmentSchema),
  /** Visitors of the report, everyone but the team by default. */
  visitors: z.optional(visitorFilterSchema),
});

/** What the visitors lost after a step did next. */
export const funnelExitSchema = z.object({
  /** Page or signal that followed, `null` when the visit ended there. */
  target: z.nullable(funnelTargetSchema),
  visits: z.number(),
});

/** Result of one step. */
export const funnelStepResultSchema = z.object({
  id: z.string(),
  /** Visits that reached the step, after all the previous ones. */
  visits: z.number(),
  /** Median time since the previous step, `null` on the first one. */
  medianSeconds: z.nullable(z.number()),
  /** What followed for the visits lost after the step, most frequent first. */
  exits: z.array(funnelExitSchema),
});

/** Visits of one language or country at each step. */
export const funnelBreakdownRowSchema = z.object({
  /** Locale or ISO country code; `ZZ` or empty when unknown. */
  key: z.string(),
  /** Visits per step, in the order of the steps. */
  visits: z.array(z.number()),
});

/** Conversion of the visits through the steps of a funnel. */
export const funnelReportSchema = z.object({
  range: funnelRangeSchema,
  steps: z.array(funnelStepResultSchema),
  /** By language of the visit at the first step. */
  byLocale: z.array(funnelBreakdownRowSchema),
  byCountry: z.array(funnelBreakdownRowSchema),
  /** By attribute of the signed-in users, from `identify()`. */
  byAttribute: z.array(
    z.object({ name: z.string(), rows: z.array(funnelBreakdownRowSchema) })
  ),
  /** Start of the oldest visit kept for the project, `null` before any. */
  dataSince: z.nullable(dateTimeSchema),
  /** Whether only the latest visits were read, on a busy site. */
  isTruncated: z.boolean(),
});

/** Page or signal seen on the project, to build steps from. */
export const funnelTargetOptionSchema = z.object({
  type: z.enum(['page', 'goal']),
  value: z.string(),
  /** Views of the page, or times the goal was reached. */
  count: z.number(),
  /** Locales it was seen in, most frequent first. */
  locales: z.array(z.string()),
});

export type FunnelTarget = z.output<typeof funnelTargetSchema>;
export type FunnelStep = z.output<typeof funnelStepSchema>;
export type FunnelInput = z.output<typeof funnelInputSchema>;
export type FunnelAPI = z.output<typeof funnelSchema>;
export type FunnelRange = z.output<typeof funnelRangeSchema>;
export type FunnelSegment = z.output<typeof funnelSegmentSchema>;
export type FunnelReportRequest = z.output<typeof funnelReportRequestSchema>;
export type FunnelExit = z.output<typeof funnelExitSchema>;
export type FunnelStepResult = z.output<typeof funnelStepResultSchema>;
export type FunnelBreakdownRow = z.output<typeof funnelBreakdownRowSchema>;
export type FunnelReport = z.output<typeof funnelReportSchema>;
export type FunnelTargetOption = z.output<typeof funnelTargetOptionSchema>;
