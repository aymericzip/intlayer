import {
  TEAM_PROFILE,
  type VisitorFilter,
  visitorFilterSchema,
} from '@intlayer/backend-contract/analytics';
import { GenericError } from '@utils/errors';

/** MongoDB condition on the visitors. Attributes are under `session.<name>`. */
export type VisitorCondition = {
  profile: typeof TEAM_PROFILE | { $ne: typeof TEAM_PROFILE };
  /** Only set on the documents of a visitor or a visit, not on the counters. */
  isSignedIn?: true | { $ne: true };
} & { [attribute: `session.${string}`]: { $in: (string | null)[] } };

/**
 * Condition selecting the visitors of a report.
 *
 * @param filter - Visitors to keep, everyone but the team by default.
 */
export const getVisitorCondition = ({
  identity,
  attributes = [],
}: VisitorFilter = {}): VisitorCondition => ({
  // `$ne` also matches the counters older than the field
  profile: identity === TEAM_PROFILE ? TEAM_PROFILE : { $ne: TEAM_PROFILE },
  // An attribute left unset means a user without it, not an anonymous visitor
  ...((identity === 'signedIn' ||
    (attributes.length > 0 && identity !== 'anonymous')) && {
    isSignedIn: true,
  }),
  ...(identity === 'anonymous' && { isSignedIn: { $ne: true } }),
  ...Object.fromEntries(
    attributes.map(({ name, values }) => [`session.${name}`, { $in: values }])
  ),
});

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
