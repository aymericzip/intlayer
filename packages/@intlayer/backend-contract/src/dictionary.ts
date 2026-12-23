import type { ContentNode, Dictionary } from '@intlayer/types/dictionary';
import { z } from 'zod/mini';
import {
  isJSONObject,
  objectIdSchema,
  paginationQueryShape,
  repeatableQueryValueSchema,
  typedValueSchema,
} from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteContentFields,
  type RouteParams,
  type RouteQuerystring,
} from './defineRoute';
import {
  type PaginatedResponse,
  paginatedResponseSchema,
  type ResponseData,
  responseDataSchema,
} from './responseData';

/** Outcome of the last commit of a CMS edit to the source `.content` file. */
export type DictionarySourceSync = {
  status:
    | 'committed'
    | 'pull-request'
    | 'up-to-date'
    | 'file-not-found'
    | 'unsupported'
    | 'error';
  /** Commit (or pull request) link on the git provider. */
  url?: string;
  commitSha?: string;
  message?: string;
  syncedAt: string;
};

/** Fields the server adds to a stored dictionary. */
type DictionaryServerFields = {
  id: string;
  projectIds: string[];
  creatorId: string;
  /** Content versions, oldest first. */
  versionList: string[];
  /** Environment the dictionary belongs to; null = shared by all. */
  environmentId?: string | null;
  sourceSync?: DictionarySourceSync;
  createdAt: string;
  updatedAt: string;
};

/**
 * Dictionary as returned by the API: the `@intlayer/types` dictionary (the
 * framework-wide source of truth for content) plus the server fields.
 */
export type DictionaryAPI = Omit<Dictionary, keyof DictionaryServerFields> &
  DictionaryServerFields;

/** Whether a value looks like a dictionary (object with a string `key`). */
const isDictionaryLike = (value: unknown): boolean =>
  isJSONObject(value) && typeof value.key === 'string';

/** Dictionary as returned by the API (content documented as any JSON). */
export const dictionarySchema =
  typedValueSchema<DictionaryAPI>(isDictionaryLike);

/** Dictionary pushed by the CLI / editor (`@intlayer/types` shape). */
export const localDictionarySchema =
  typedValueSchema<Dictionary>(isDictionaryLike);

/**
 * Content node of a dictionary (`@intlayer/types`), in the `$` syntax
 * (`{ "$t": { "en": "Hi" } }`). Routes listing it in `contentFields` serve
 * and accept the v9 shape for older clients.
 */
export const contentNodeSchema = typedValueSchema<ContentNode>();

/** Content of every dictionary of a list response. */
const listedContentFields = {
  response: [['data', '*', 'content']],
} as const satisfies RouteContentFields;

/** Content of the dictionary of a single response. */
const returnedContentFields = {
  response: [['data', 'content']],
} as const satisfies RouteContentFields;

/** Result of a push, per dictionary. */
const pushedDictionarySchema = z.object({
  key: z.string(),
  localId: z.string(),
  id: z.optional(z.string()),
});

export const pushDictionariesResultSchema = z.object({
  newDictionaries: z.array(pushedDictionarySchema),
  updatedDictionaries: z.array(pushedDictionarySchema),
  upToDateDictionaries: z.array(pushedDictionarySchema),
  error: z.array(
    z.object({
      id: z.optional(z.string()),
      key: z.string(),
      localId: z.optional(z.string()),
      message: z.string(),
    })
  ),
});

const dictionaryIdParamsSchema = z.object({ dictionaryId: objectIdSchema });

/** Most dictionaries one bulk deletion accepts. */
export const MAX_DELETED_DICTIONARIES = 500;

/** Result of a bulk deletion: the ids actually deleted. */
export const deleteDictionariesResultSchema = z.object({
  deletedIds: z.array(z.string()),
});

/** REST contract of the `/api/dictionary` routes. */
/** Word count of the dictionaries the user can access. */
const dictionaryWordCountSchema = z.object({
  /** The requested ids that belong to the user's projects */
  dictionaryIds: z.array(z.string()),
  wordCount: z.number(),
});

export const dictionaryContract = defineRouteGroup({
  prefix: '/api/dictionary',
  tag: 'Dictionary',
  routes: {
    getDictionaries: defineRoute({
      method: 'GET',
      path: '/',
      summary: 'List the dictionaries of the selected project',
      contentFields: listedContentFields,
      schemas: {
        querystring: z.looseObject({
          ...paginationQueryShape,
          ids: z.optional(repeatableQueryValueSchema),
          projectId: z.optional(z.string()),
          projectIds: z.optional(repeatableQueryValueSchema),
          organizationId: z.optional(z.string()),
          organizationIds: z.optional(repeatableQueryValueSchema),
          userId: z.optional(z.string()),
          userIds: z.optional(repeatableQueryValueSchema),
          creatorId: z.optional(z.string()),
          creatorIds: z.optional(repeatableQueryValueSchema),
          title: z.optional(z.string()),
          description: z.optional(z.string()),
          key: z.optional(z.string()),
          keys: z.optional(repeatableQueryValueSchema),
          tags: z.optional(repeatableQueryValueSchema),
          kind: z.optional(z.enum(['dictionary', 'collection', 'variant'])),
          type: z.optional(repeatableQueryValueSchema),
          location: z.optional(z.enum(['remote', 'local', 'both', 'none'])),
        }),
        response: { 200: paginatedResponseSchema(dictionarySchema) },
      },
    }),
    getDictionariesKeys: defineRoute({
      method: 'GET',
      path: '/keys',
      summary: 'Keys of every dictionary of the selected project',
      schemas: {
        response: { 200: responseDataSchema(z.array(z.string())) },
      },
    }),
    getDictionariesUpdateTimestamp: defineRoute({
      method: 'GET',
      path: '/update',
      summary: 'Last update time (epoch ms) of each dictionary, by id',
      schemas: {
        response: {
          200: responseDataSchema(
            z.record(
              z.string(),
              z.object({ key: z.string(), updatedAt: z.number() })
            )
          ),
        },
      },
    }),
    getDictionariesByKeys: defineRoute({
      method: 'GET',
      path: '/by-keys',
      summary: 'Get several dictionaries by key',
      contentFields: listedContentFields,
      schemas: {
        querystring: z.object({
          /** Comma-separated string or repeated parameter. */
          keys: repeatableQueryValueSchema,
          version: z.optional(z.string()),
        }),
        response: { 200: responseDataSchema(z.array(dictionarySchema)) },
      },
    }),
    getDictionary: defineRoute({
      method: 'GET',
      path: '/:dictionaryKey',
      summary: 'Get a dictionary by key',
      contentFields: returnedContentFields,
      schemas: {
        params: z.object({
          dictionaryKey: z.string().check(z.minLength(1), z.maxLength(255)),
        }),
        querystring: z.object({ version: z.optional(z.string()) }),
        response: { 200: responseDataSchema(dictionarySchema) },
      },
    }),
    addDictionary: defineRoute({
      method: 'POST',
      path: '/',
      summary: 'Create a dictionary in the selected project',
      contentFields: {
        ...returnedContentFields,
        body: [['dictionary', 'content']],
      },
      schemas: {
        body: z.object({
          dictionary: z.looseObject({
            key: z.string().check(z.minLength(1)),
            projectIds: z.array(z.string()),
            content: z.optional(contentNodeSchema),
            title: z.optional(z.string()),
            description: z.optional(z.string()),
            priority: z.optional(z.number()),
            importMode: z.optional(z.enum(['static', 'dynamic', 'fetch'])),
            tags: z.optional(z.array(z.string())),
            environmentId: z.optional(z.string()),
          }),
        }),
        response: { 200: responseDataSchema(dictionarySchema) },
      },
    }),
    pushDictionaries: defineRoute({
      method: 'PATCH',
      path: '/',
      summary: 'Push local dictionaries (CLI): create or version them',
      contentFields: { body: [['dictionaries', '*', 'content']] },
      schemas: {
        body: z.object({ dictionaries: z.array(localDictionarySchema) }),
        response: { 200: responseDataSchema(pushDictionariesResultSchema) },
      },
    }),
    updateDictionary: defineRoute({
      method: 'PUT',
      path: '/:dictionaryId',
      summary: 'Update a dictionary of the selected project',
      contentFields: { ...returnedContentFields, body: [['content']] },
      schemas: {
        params: dictionaryIdParamsSchema,
        body: typedValueSchema<Partial<DictionaryAPI>>(isJSONObject),
        response: { 200: responseDataSchema(dictionarySchema) },
      },
    }),
    deleteDictionary: defineRoute({
      method: 'DELETE',
      path: '/:dictionaryId',
      summary: 'Delete a dictionary of the selected project',
      contentFields: returnedContentFields,
      schemas: {
        params: dictionaryIdParamsSchema,
        response: { 200: responseDataSchema(dictionarySchema) },
      },
    }),
    deleteDictionaries: defineRoute({
      method: 'POST',
      path: '/delete',
      summary:
        'Delete several dictionaries of the selected project; ids already deleted are skipped',
      schemas: {
        body: z.object({
          dictionaryIds: z
            .array(objectIdSchema)
            .check(z.minLength(1), z.maxLength(MAX_DELETED_DICTIONARIES)),
        }),
        response: { 200: responseDataSchema(deleteDictionariesResultSchema) },
      },
    }),
    countDictionaryWords: defineRoute({
      method: 'POST',
      path: '/word-count',
      summary:
        "Count the words of dictionaries in one locale; ids outside the user's projects are skipped",
      schemas: {
        body: z.object({
          dictionaryIds: z
            .array(objectIdSchema)
            .check(z.maxLength(MAX_DELETED_DICTIONARIES)),
          /** Locale whose content is counted; all locales when omitted. */
          locale: z.optional(z.string()),
        }),
        response: { 200: responseDataSchema(dictionaryWordCountSchema) },
      },
    }),
  },
});

/** Route definitions of the `/api/dictionary` group, by name. */
export type DictionaryRoutes = (typeof dictionaryContract)['routes'];

export type DictionaryWordCount = z.output<typeof dictionaryWordCountSchema>;
export type CountDictionaryWordsBody = RouteBodyInput<
  DictionaryRoutes['countDictionaryWords']
>;
export type CountDictionaryWordsResult = ResponseData<DictionaryWordCount>;

export type PushDictionariesResultData = z.output<
  typeof pushDictionariesResultSchema
>;
export type GetDictionariesParams = RouteQuerystring<
  DictionaryRoutes['getDictionaries']
>;
export type GetDictionariesResult = PaginatedResponse<DictionaryAPI>;
export type GetDictionariesKeysResult = ResponseData<string[]>;
export type GetDictionariesUpdateTimestampResult = ResponseData<
  Record<string, { key: string; updatedAt: number }>
>;
export type GetDictionaryParams = RouteParams<
  DictionaryRoutes['getDictionary']
>;
export type GetDictionaryQuery = RouteQuerystring<
  DictionaryRoutes['getDictionary']
>;
export type GetDictionaryResult = ResponseData<DictionaryAPI>;
export type GetDictionariesByKeysQuery = RouteQuerystring<
  DictionaryRoutes['getDictionariesByKeys']
>;
export type GetDictionariesByKeysResult = ResponseData<DictionaryAPI[]>;
export type AddDictionaryBody = RouteBodyInput<
  DictionaryRoutes['addDictionary']
>;
export type AddDictionaryResult = ResponseData<DictionaryAPI>;
export type PushDictionariesBody = RouteBodyInput<
  DictionaryRoutes['pushDictionaries']
>;
export type PushDictionariesResult = ResponseData<PushDictionariesResultData>;
export type UpdateDictionaryParam = RouteParams<
  DictionaryRoutes['updateDictionary']
>;
export type UpdateDictionaryBody = RouteBodyInput<
  DictionaryRoutes['updateDictionary']
>;
export type UpdateDictionaryResult = ResponseData<DictionaryAPI>;
export type DeleteDictionaryParam = RouteParams<
  DictionaryRoutes['deleteDictionary']
>;
export type DeleteDictionaryResult = ResponseData<DictionaryAPI>;
export type DeleteDictionariesBody = RouteBodyInput<
  DictionaryRoutes['deleteDictionaries']
>;
export type DeleteDictionariesResultData = z.output<
  typeof deleteDictionariesResultSchema
>;
export type DeleteDictionariesResult =
  ResponseData<DeleteDictionariesResultData>;
