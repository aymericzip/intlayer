import {
  type AttributeBracket,
  type AttributeFilter,
  getAttributeBrackets,
  getUsualAttribute,
  USUAL_ATTRIBUTES,
  type VisitorAttributes,
  type VisitorFilter,
  type VisitorIdentityFilter,
  type VisitorTeamFilter,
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
): VisitorFilter | undefined =>
  setAttributeValues(
    filter,
    name,
    toggleFilterValue(getAttributeValues(filter, name), value)
  );

/** Selects the values of an attribute, none to stop filtering by it. */
const setAttributeValues = (
  filter: VisitorFilter,
  name: string,
  values: AttributeFilter['values']
): VisitorFilter | undefined => {
  const others = (filter.attributes ?? []).filter(
    (attribute) => attribute.name !== name
  );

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

/** Lowest and highest brackets selected, `undefined` without a limit. */
export type AttributeRange = {
  from?: number;
  to?: number;
};

/**
 * Range selected for an attribute with brackets. A range open on both sides
 * is no filter: it also covers the users without the attribute.
 *
 * @param filter - Current filter.
 * @param name - Attribute.
 * @param brackets - Brackets of the attribute.
 */
export const getAttributeRange = (
  filter: VisitorFilter | undefined,
  name: string,
  brackets: AttributeBracket[]
): AttributeRange => {
  const values = getAttributeValues(filter, name);
  const selected = brackets.filter(({ value }) => values.includes(value));
  const first = selected[0];
  const last = selected.at(-1);

  return {
    from: first === brackets[0] ? undefined : first?.from,
    to: last?.to,
  };
};

/**
 * Selects a range of an attribute with brackets.
 *
 * @param filter - Current filter.
 * @param name - Attribute.
 * @param brackets - Brackets of the attribute.
 * @param range - Lowest and highest numbers, both included.
 */
export const selectAttributeRange = (
  filter: VisitorFilter = {},
  name: string,
  brackets: AttributeBracket[],
  { from, to }: AttributeRange
): VisitorFilter | undefined => {
  const isOpen = from === undefined && to === undefined;
  const selected = brackets.filter(
    (bracket) =>
      !isOpen &&
      bracket.from >= (from ?? 0) &&
      (bracket.to ?? Number.POSITIVE_INFINITY) <=
        (to ?? Number.POSITIVE_INFINITY)
  );
  const hasNotSet = getAttributeValues(filter, name).includes(null);

  return setAttributeValues(filter, name, [
    ...selected.map(({ value }) => value),
    ...(hasNotSet ? [null] : []),
  ]);
};

/** Attribute a filter can be made of. */
export type AttributeChoice = {
  name: string;
  values: string[];
  /** Set when every value is a number range, selected as one. */
  brackets?: AttributeBracket[];
};

/**
 * Attributes to filter by: the usual ones first, then those of the app. One
 * selected stays listed without recent visits, so it can be removed.
 *
 * @param attributes - Attributes of the users, with their values.
 * @param filter - Current filter.
 */
export const listAttributeChoices = (
  attributes: VisitorAttributes,
  filter: VisitorFilter | undefined
): AttributeChoice[] => {
  const names = new Set(
    [...attributes, ...(filter?.attributes ?? [])].map(({ name }) => name)
  );
  const getPosition = (name: string): number => {
    const usualAttribute = getUsualAttribute(name);

    return usualAttribute
      ? USUAL_ATTRIBUTES.indexOf(usualAttribute)
      : USUAL_ATTRIBUTES.length;
  };

  return [...names]
    .map((name): AttributeChoice => {
      const rows =
        attributes.find((attribute) => attribute.name === name)?.rows ?? [];
      const values = [
        ...new Set([
          ...rows.map(({ key }) => key),
          ...getAttributeValues(filter, name).filter((value) => value !== null),
        ]),
      ];
      const brackets = getAttributeBrackets(name);
      const isRange = values.every((value) =>
        brackets?.some((bracket) => bracket.value === value)
      );

      return { name, values, ...(brackets && isRange && { brackets }) };
    })
    .sort(
      (first, second) => getPosition(first.name) - getPosition(second.name)
    );
};

/** Number of values selected, shown on the filter button. A range is one. */
export const countVisitorFilters = ({
  identity,
  team,
  attributes = [],
  locales = [],
  domains = [],
}: VisitorFilter = {}): number =>
  attributes.reduce(
    (count, { name, values }) => {
      const isBracket = (value: string | null): boolean =>
        Boolean(
          getAttributeBrackets(name)?.some((bracket) => bracket.value === value)
        );
      const others = values.filter((value) => !isBracket(value));

      return count + others.length + (others.length < values.length ? 1 : 0);
    },
    locales.length + domains.length + (identity ? 1 : 0) + (team ? 1 : 0)
  );
