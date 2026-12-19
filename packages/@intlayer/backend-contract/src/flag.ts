import { FLAG_KEY_MAX_LENGTH, FLAG_KEY_PATTERN } from '@intlayer/types/flag';
import { z } from 'zod/mini';
import { dateTimeSchema } from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteParams,
} from './defineRoute';
import { type ResponseData, responseDataSchema } from './responseData';

/** Key of a feature flag, as accepted in `intlayer.config.ts`. */
const flagKeySchema = z
  .string()
  .check(
    z.minLength(1),
    z.maxLength(FLAG_KEY_MAX_LENGTH),
    z.regex(FLAG_KEY_PATTERN)
  );

/** Value of a feature flag. */
const flagValueSchema = z.union([z.boolean(), z.string()]);

/** Declaration of a flag in `intlayer.config.ts` (`flags.<key>`). */
const flagDeclarationSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('boolean'),
    default: z.optional(z.boolean()),
    description: z.optional(z.string()),
  }),
  z.object({
    type: z.literal('string'),
    // `readonly`: the `values` of `intlayer.config.ts` are often `as const`
    values: z.readonly(z.array(z.string()).check(z.minLength(1))),
    default: z.optional(z.string()),
    description: z.optional(z.string()),
  }),
]);

/** Visitors a rule applies to; an omitted criterion matches everyone. */
const flagAudienceSchema = z.object({
  locales: z.optional(z.array(z.string())),
  countries: z.optional(z.array(z.string())),
  urlPatterns: z.optional(z.array(z.string())),
  devices: z.optional(z.array(z.enum(['mobile', 'desktop', 'tablet']))),
});

/** Per-visitor rule of a flag, tried in order. */
export const flagRuleSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string(),
    kind: z.literal('target'),
    when: flagAudienceSchema,
    value: flagValueSchema,
  }),
  z.object({
    id: z.string(),
    kind: z.literal('rollout'),
    when: z.optional(flagAudienceSchema),
    percentage: z.number(),
    value: flagValueSchema,
  }),
  z.object({
    id: z.string(),
    kind: z.literal('experiment'),
    experimentKey: z.string(),
    /** Arms served, control first: copied from the running experiment. */
    arms: z.optional(
      z.array(z.object({ value: flagValueSchema, weight: z.number() }))
    ),
    /** Share of the eligible visitors that enter, from 0 to 100. */
    allocation: z.optional(z.number()),
    when: z.optional(flagAudienceSchema),
  }),
]);

/** Content (dictionaries, tables) whose variant follows the flag. */
export const flagContentBindingSchema = z.object({
  dictionaries: z.array(z.string()),
  tables: z.array(z.string()),
});

/** Feature flag of an environment, as returned by the API. */
export const flagSchema = z.looseObject({
  id: z.string(),
  key: z.string(),
  type: z.enum(['boolean', 'string']),
  /** Allowed values of a string flag. */
  values: z.optional(z.array(z.string())),
  defaultValue: flagValueSchema,
  value: flagValueSchema,
  description: z.optional(z.string()),
  /** `content`: implicit flag driving the variants of a dictionary or table. */
  kind: z.optional(z.enum(['code', 'content'])),
  /** Content whose variant follows the value of the flag. */
  content: z.optional(flagContentBindingSchema),
  /** Per-visitor rules, tried in order before `value`. */
  rules: z.optional(z.array(flagRuleSchema)),
  /** Incremented on each change of `value` or `rules`. */
  revision: z.optional(z.number()),
  /** `false` once the key is gone from the last pushed configuration. */
  isDeclared: z.boolean(),
  projectId: z.string(),
  organizationId: z.string(),
  /** `null` for production. */
  environmentId: z.nullable(z.string()),
  creatorId: z.string(),
  /** Last user to change `value`. */
  updaterId: z.optional(z.string()),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

/** Rule as written in the CMS: the backend assigns the id. */
const flagRuleInputSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('target'),
    when: flagAudienceSchema,
    value: flagValueSchema,
  }),
  z.object({
    kind: z.literal('rollout'),
    when: z.optional(flagAudienceSchema),
    percentage: z.number(),
    value: flagValueSchema,
  }),
]);

const flagKeyParamsSchema = z.object({ flagKey: flagKeySchema });

/** REST contract of the `/api/flag` routes (session project and environment). */
export const flagContract = defineRouteGroup({
  prefix: '/api/flag',
  tag: 'Flag',
  routes: {
    getFlags: defineRoute({
      method: 'GET',
      path: '/',
      summary: 'List the feature flags of the selected environment',
      schemas: {
        response: { 200: responseDataSchema(z.array(flagSchema)) },
      },
    }),
    pushFlagDeclarations: defineRoute({
      method: 'PUT',
      path: '/declarations',
      summary:
        'Synchronize the flags declared in the configuration (`intlayer config push`)',
      schemas: {
        body: z.object({
          flags: z.record(flagKeySchema, flagDeclarationSchema),
          /**
           * Dictionaries and tables following each flag
           * (`experiments.<key>.dictionaries` / `database`). Omitted by older
           * CLIs: the stored binding is then kept.
           */
          content: z.optional(
            z.record(flagKeySchema, flagContentBindingSchema)
          ),
        }),
        response: { 200: responseDataSchema(z.array(flagSchema)) },
      },
    }),
    updateFlagValue: defineRoute({
      method: 'PUT',
      path: '/:flagKey/value',
      summary: 'Change the value of a feature flag',
      schemas: {
        params: flagKeyParamsSchema,
        body: z.object({ value: flagValueSchema }),
        response: { 200: responseDataSchema(flagSchema) },
      },
    }),
    updateFlagRules: defineRoute({
      method: 'PUT',
      path: '/:flagKey/rules',
      summary:
        'Replace the targeting and rollout rules of a feature flag (experiment rules are managed by the experiment)',
      schemas: {
        params: flagKeyParamsSchema,
        body: z.object({ rules: z.array(flagRuleInputSchema) }),
        response: { 200: responseDataSchema(flagSchema) },
      },
    }),
    createContentFlag: defineRoute({
      method: 'POST',
      path: '/content',
      summary:
        'Create the implicit flag driving the variants of a dictionary or a table',
      schemas: {
        body: z.object({
          target: z.object({
            type: z.enum(['dictionary', 'table']),
            name: z.string(),
          }),
        }),
        response: { 200: responseDataSchema(flagSchema) },
      },
    }),
    deleteFlag: defineRoute({
      method: 'DELETE',
      path: '/:flagKey',
      summary: 'Delete a feature flag',
      schemas: {
        params: flagKeyParamsSchema,
        response: { 200: responseDataSchema(flagSchema) },
      },
    }),
  },
});

/** Route definitions of the `/api/flag` group, by name. */
export type FlagRoutes = (typeof flagContract)['routes'];

export type FlagAPI = z.output<typeof flagSchema>;
export type FlagRuleAPI = z.output<typeof flagRuleSchema>;
export type FlagContentBindingAPI = z.output<typeof flagContentBindingSchema>;
export type GetFlagsResult = ResponseData<FlagAPI[]>;
export type PushFlagDeclarationsBody = RouteBodyInput<
  FlagRoutes['pushFlagDeclarations']
>;
export type PushFlagDeclarationsResult = ResponseData<FlagAPI[]>;
export type UpdateFlagValueParams = RouteParams<FlagRoutes['updateFlagValue']>;
export type UpdateFlagValueBody = RouteBodyInput<FlagRoutes['updateFlagValue']>;
export type UpdateFlagValueResult = ResponseData<FlagAPI>;
export type DeleteFlagParams = RouteParams<FlagRoutes['deleteFlag']>;
export type DeleteFlagResult = ResponseData<FlagAPI>;
export type UpdateFlagRulesParams = RouteParams<FlagRoutes['updateFlagRules']>;
export type UpdateFlagRulesBody = RouteBodyInput<FlagRoutes['updateFlagRules']>;
export type UpdateFlagRulesResult = ResponseData<FlagAPI>;
export type CreateContentFlagBody = RouteBodyInput<
  FlagRoutes['createContentFlag']
>;
export type CreateContentFlagResult = ResponseData<FlagAPI>;
