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
