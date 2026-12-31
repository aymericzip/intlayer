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
} & { [attribute: `session.${string}`]: { $in: (string | null)[] } };

/** Condition on the visits, whose pages each have a language. */
export type VisitCondition = Omit<VisitorCondition, 'locale'> & {
  'steps.locale'?: { $in: string[] };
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
});

/**
 * Turns the condition of a report into the one of its visits: those with a
 * page in the languages. The other pages of these visits are still to remove.
 *
 * @param condition - Condition from {@link getVisitorCondition}.
 */
export const toVisitCondition = <Condition extends VisitorCondition>({
  locale,
  ...condition
}: Condition): Omit<Condition, 'locale'> & VisitCondition =>
  ({
    ...condition,
    ...(locale && { 'steps.locale': locale }),
  }) as Omit<Condition, 'locale'> & VisitCondition;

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
