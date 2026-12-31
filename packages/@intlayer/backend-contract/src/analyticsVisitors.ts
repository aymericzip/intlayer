import { z } from 'zod/mini';

/** Longest domain name. */
const DOMAIN_MAX_LENGTH = 253;

/** Profile of the members of the project: left out unless selected. */
export const TEAM_PROFILE = 'team';

/** Most attributes of a user kept from `identify()`. */
export const SESSION_MAX_ATTRIBUTES = 20;

/** Longest name or value of an attribute. */
export const SESSION_ATTRIBUTE_MAX_LENGTH = 64;

/**
 * Most bytes of attributes kept for a user: the browser sends them back in the
 * header of each batch.
 */
export const SESSION_MAX_BYTES = 2 * 1024;

/** Letters first: the name is a MongoDB key, where dots and `$` are special. */
export const SESSION_ATTRIBUTE_NAME = /^\p{L}[\p{L}\p{N}_-]*$/u;

/** Most values of one attribute a filter can select. */
export const VISITOR_FILTER_MAX_VALUES = 50;

/** Longest locale code a filter can select. */
const LOCALE_MAX_LENGTH = 35;

/** Longest serialized filter, sent in a query string. */
export const VISITOR_FILTER_MAX_LENGTH = 8 * 1024;

/** Values an attribute can take, any of them. */
export const attributeFilterSchema = z.object({
  name: z
    .string()
    .check(
      z.maxLength(SESSION_ATTRIBUTE_MAX_LENGTH),
      z.regex(SESSION_ATTRIBUTE_NAME)
    ),
  /** `null` selects the users without the attribute. */
  values: z
    .array(
      z.nullable(z.string().check(z.maxLength(SESSION_ATTRIBUTE_MAX_LENGTH)))
    )
    .check(z.minLength(1), z.maxLength(VISITOR_FILTER_MAX_VALUES)),
});

/** Visitors a report covers: everyone but the team, by default. */
export const visitorFilterSchema = z.object({
  /** Signed-in users are those given to `identify()`. */
  identity: z.optional(z.enum(['signedIn', 'anonymous'])),
  /** Members of the project, left out by default. */
  team: z.optional(z.enum(['included', 'only'])),
  /** Attributes of the signed-in users, who match all of them. */
  attributes: z.optional(
    z.array(attributeFilterSchema).check(z.maxLength(SESSION_MAX_ATTRIBUTES))
  ),
  /** Languages the pages were seen in, any of them. */
  locales: z.optional(
    z
      .array(z.string().check(z.minLength(1), z.maxLength(LOCALE_MAX_LENGTH)))
      .check(z.maxLength(VISITOR_FILTER_MAX_VALUES))
  ),
  /** Domains the pages were seen on, any of them. */
  domains: z.optional(
    z
      .array(z.string().check(z.minLength(1), z.maxLength(DOMAIN_MAX_LENGTH)))
      .check(z.maxLength(VISITOR_FILTER_MAX_VALUES))
  ),
});

export type AnalyticsProfile = typeof TEAM_PROFILE;
export type AttributeFilter = z.output<typeof attributeFilterSchema>;
export type VisitorFilter = z.output<typeof visitorFilterSchema>;
export type VisitorIdentityFilter = NonNullable<VisitorFilter['identity']>;
export type VisitorTeamFilter = NonNullable<VisitorFilter['team']>;

/**
 * Whether a filter needs the visits themselves, kept 91 days, rather than the
 * daily counters, which only tell the team and the languages apart.
 *
 * @param filter - Filter of the visitors.
 */
export const isVisitFilter = ({
  identity,
  attributes = [],
  domains = [],
}: VisitorFilter = {}): boolean =>
  attributes.length > 0 || domains.length > 0 || identity !== undefined;
