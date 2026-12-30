import type {
  AttributeFilter,
  VisitorFilter,
  VisitorIdentityFilter,
} from '@intlayer/backend-contract/analytics';
import { toggleFilterValue } from '#components/Filters/FilterChoiceList';

/** Filter without its empty parts, `undefined` when nothing is left. */
const toVisitorFilter = ({
  identity,
  attributes = [],
}: VisitorFilter): VisitorFilter | undefined =>
  identity || attributes.length > 0
    ? {
        ...(identity && { identity }),
        ...(attributes.length > 0 && { attributes }),
      }
    : undefined;

/**
 * Selects an identity, or clears it when already selected. Anonymous visitors
 * have no attribute, so selecting them clears those.
 *
 * @param filter - Current filter.
 * @param identity - Identity clicked.
 */
export const toggleIdentity = (
  filter: VisitorFilter = {},
  identity: VisitorIdentityFilter
): VisitorFilter | undefined =>
  toVisitorFilter({
    identity: filter.identity === identity ? undefined : identity,
    attributes: identity === 'anonymous' ? [] : filter.attributes,
  });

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
    identity: filter.identity === 'anonymous' ? undefined : filter.identity,
    attributes: values.length > 0 ? [...others, { name, values }] : others,
  });
};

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
  attributes = [],
}: VisitorFilter = {}): number =>
  attributes.reduce(
    (count, { values }) => count + values.length,
    identity ? 1 : 0
  );
