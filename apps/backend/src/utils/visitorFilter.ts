import {
  TEAM_PROFILE,
  type VisitorFilter,
  visitorFilterSchema,
} from '@intlayer/backend-contract/analytics';
import { GenericError } from '@utils/errors';

/** MongoDB condition on the visitors. Attributes are under `session.<name>`. */
export type VisitorCondition = {
  /** Nothing when the team is counted with the others. */
  profile?: typeof TEAM_PROFILE | { $ne: typeof TEAM_PROFILE };
  /** Only set on the documents of a visitor or a visit, not on the counters. */
  isSignedIn?: true | { $ne: true };
  /** Language of a counter or a visitor. Visits have one for each page. */
  locale?: { $in: string[] };
  /** Domains of a visitor. Not on the counters, and for each page of a visit. */
  domain?: { $in: string[] };
} & { [attribute: `session.${string}`]: { $in: (string | null)[] } };

/** Condition on the visits, whose pages each have a language and a domain. */
export type VisitCondition = Omit<VisitorCondition, 'locale' | 'domain'> & {
  'steps.locale'?: { $in: string[] };
  'steps.domain'?: { $in: string[] };
};

/**
 * Condition selecting the visitors of a report.
 *
 * @param filter - Visitors to keep, everyone but the team by default.
 */
export const getVisitorCondition = ({
  identity,
  team,
  attributes = [],
  locales = [],
  domains = [],
}: VisitorFilter = {}): VisitorCondition => ({
  // `$ne` also matches the counters older than the field
  ...(team !== 'included' && {
    profile: team === 'only' ? TEAM_PROFILE : { $ne: TEAM_PROFILE },
  }),
  // An attribute left unset means a user without it, not an anonymous visitor
  ...((identity === 'signedIn' ||
    (attributes.length > 0 && identity !== 'anonymous')) && {
    isSignedIn: true,
  }),
  ...(identity === 'anonymous' && { isSignedIn: { $ne: true } }),
  ...Object.fromEntries(
    attributes.map(({ name, values }) => [`session.${name}`, { $in: values }])
  ),
  ...(locales.length > 0 && { locale: { $in: locales } }),
  ...(domains.length > 0 && { domain: { $in: domains } }),
});

/**
 * Turns the condition of a report into the one of its visits: those with a
 * page in the languages, on the domains. The other pages of these visits are still to remove.
 *
 * @param condition - Condition from {@link getVisitorCondition}.
 */
export const toVisitCondition = <Condition extends VisitorCondition>({
  locale,
  domain,
  ...condition
}: Condition): Omit<Condition, 'locale' | 'domain'> & VisitCondition =>
  ({
    ...condition,
    ...(locale && { 'steps.locale': locale }),
    ...(domain && { 'steps.domain': domain }),
  }) as Omit<Condition, 'locale' | 'domain'> & VisitCondition;

/**
 * Reads the filter of a query string.
 *
 * @param serializedFilter - Filter in JSON.
 * @throws GenericError `INVALID_REQUEST_BODY`.
 */
export const parseVisitorFilter = (
  serializedFilter: string | undefined
): VisitorFilter | undefined => {
  if (!serializedFilter) return undefined;

  try {
    return visitorFilterSchema.parse(JSON.parse(serializedFilter));
  } catch {
    throw new GenericError('INVALID_REQUEST_BODY', { visitors: 'invalid' });
  }
};
