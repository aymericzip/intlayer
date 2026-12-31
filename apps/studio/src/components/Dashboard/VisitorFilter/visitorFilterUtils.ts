import type {
  AttributeFilter,
  VisitorFilter,
  VisitorIdentityFilter,
  VisitorTeamFilter,
} from '@intlayer/backend-contract/analytics';
import { toggleFilterValue } from '#components/Filters/FilterChoiceList';

/** Filter without its empty parts, `undefined` when nothing is left. */
const toVisitorFilter = ({
  identity,
  team,
  attributes = [],
  locales = [],
  domains = [],
}: VisitorFilter): VisitorFilter | undefined =>
  identity ||
  team ||
  attributes.length > 0 ||
  locales.length > 0 ||
  domains.length > 0
    ? {
        ...(identity && { identity }),
        ...(team && { team }),
        ...(attributes.length > 0 && { attributes }),
        ...(locales.length > 0 && { locales }),
        ...(domains.length > 0 && { domains }),
      }
    : undefined;

/**
 * Selects an identity. Anonymous visitors have no attribute, so selecting them
 * clears those.
 *
 * @param filter - Current filter.
 * @param identity - Identity selected, `undefined` for every visitor.
 */
export const selectIdentity = (
  filter: VisitorFilter = {},
  identity: VisitorIdentityFilter | undefined
): VisitorFilter | undefined =>
  toVisitorFilter({
    ...filter,
    identity,
    attributes: identity === 'anonymous' ? [] : filter.attributes,
  });

/**
 * Selects how the team is counted.
 *
 * @param filter - Current filter.
 * @param team - `undefined` to leave it out.
 */
export const selectTeam = (
  filter: VisitorFilter = {},
  team: VisitorTeamFilter | undefined
): VisitorFilter | undefined => toVisitorFilter({ ...filter, team });

/**
 * Adds a value of an attribute to the filter, or removes it.
 *
 * @param filter - Current filter.
 * @param name - Attribute.
 * @param value - Value clicked, `null` for the users without the attribute.
 */
export const toggleAttributeValue = (
  filter: VisitorFilter = {},
  name: string,
  value: string | null
): VisitorFilter | undefined => {
  const attributes = filter.attributes ?? [];
  const values = toggleFilterValue(getAttributeValues(filter, name), value);
  const others = attributes.filter((attribute) => attribute.name !== name);

  return toVisitorFilter({
    ...filter,
    identity: filter.identity === 'anonymous' ? undefined : filter.identity,
    attributes: values.length > 0 ? [...others, { name, values }] : others,
  });
};

/**
 * Adds a language to the filter, or removes it.
 *
 * @param filter - Current filter.
 * @param locale - Language clicked.
 */
export const toggleLocale = (
  filter: VisitorFilter = {},
  locale: string
): VisitorFilter | undefined =>
  toVisitorFilter({
    ...filter,
    locales: toggleFilterValue(filter.locales ?? [], locale),
  });

/**
 * Adds a domain to the filter, or removes it.
 *
 * @param filter - Current filter.
 * @param domain - Domain clicked.
 */
export const toggleDomain = (
  filter: VisitorFilter = {},
  domain: string
): VisitorFilter | undefined =>
  toVisitorFilter({
    ...filter,
    domains: toggleFilterValue(filter.domains ?? [], domain),
  });

/** Values selected for an attribute. */
export const getAttributeValues = (
  filter: VisitorFilter | undefined,
  name: string
): AttributeFilter['values'] =>
  filter?.attributes?.find((attribute) => attribute.name === name)?.values ??
  [];

/** Number of values selected, shown on the filter button. */
export const countVisitorFilters = ({
  identity,
  team,
  attributes = [],
  locales = [],
  domains = [],
}: VisitorFilter = {}): number =>
  attributes.reduce(
    (count, { values }) => count + values.length,
    locales.length + domains.length + (identity ? 1 : 0) + (team ? 1 : 0)
  );
