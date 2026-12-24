import { z } from 'zod/mini';

/** 24-character hexadecimal MongoDB ObjectId, serialized as a string. */
export const objectIdSchema = z.string().check(z.regex(/^[a-fA-F0-9]{24}$/));

/**
 * Query string value that may be repeated (`?id=a&id=b`): Fastify parses it
 * as a single string or as an array of strings.
 */
export const repeatableQueryValueSchema = z.union([
  z.string(),
  z.array(z.string()),
]);

/** Pagination fields shared by every paginated list endpoint. */
export const paginationQueryShape = {
  page: z.optional(z.union([z.string(), z.number()])),
  pageSize: z.optional(z.union([z.string(), z.number()])),
};

/** Date serialized by `JSON.stringify` (ISO 8601). */
export const dateTimeSchema = z.string();

/** Kind of trace left on the platform. */
export const activityTypeSchema = z.enum([
  'signIn',
  'cliLogin',
  'accessKey',
  'project',
  'dictionary',
  'tag',
  'flag',
  'experiment',
  'databaseTable',
  'asset',
  'discussion',
]);

/** One trace left on the platform, for the admins. */
export const activityEventSchema = z.object({
  type: activityTypeSchema,
  /** For the resources only: a sign-in has none. */
  action: z.optional(z.enum(['created', 'updated'])),
  date: dateTimeSchema,
  /** Name, key or title of the resource. */
  label: z.optional(z.string()),
  projectName: z.optional(z.string()),
  /** Who did it, when known: updates do not store their author. */
  userName: z.optional(z.string()),
});

/** Recent activity of a project, or of every project of an organization. */
export const workspaceActivitySchema = z.object({
  /** Latest known trace, within a day for the sessions. */
  lastActiveAt: z.nullable(dateTimeSchema),
  /** Members seen in the last 30 days. */
  activeMemberCount: z.number(),
  projectCount: z.number(),
  dictionaryCount: z.number(),
  discussionCount: z.number(),
  /** AI calls of the last 30 days. */
  aiRequestCount: z.number(),
  /** Latest traces, newest first. */
  events: z.array(activityEventSchema),
});

export type ActivityType = z.output<typeof activityTypeSchema>;
export type ActivityEventAPI = z.output<typeof activityEventSchema>;
export type WorkspaceActivityAPI = z.output<typeof workspaceActivitySchema>;

/**
 * String narrowed to a type owned by another package (ex: `Locale` from
 * `@intlayer/types`), without duplicating its values. Validated and
 * documented as a plain string.
 */
export const typedStringSchema = <Value extends string>() =>
  z.custom<Value>((value) => typeof value === 'string');

/**
 * Value whose type is owned by another package (ex: AI configuration or
 * dictionaries from `@intlayer/types`), documented as any JSON value.
 * @param isValid - Optional shallow runtime check (defaults to accept all).
 */
export const typedValueSchema = <Value>(
  isValid: (value: unknown) => boolean = () => true
) => z.custom<Value>(isValid);

/** Whether a value is a plain JSON object (not null, not an array). */
export const isJSONObject = (
  value: unknown
): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
