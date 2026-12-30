import {
  TEAM_PROFILE,
  type VisitorAttributes,
  type VisitorFilter,
  type VisitorIdentityFilter,
} from '@intlayer/backend-contract/analytics';
import { useGetVisitorAttributes } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type FilterChoice,
  FilterChoiceList,
} from '#components/Filters/FilterChoiceList';
import { FilterMenu } from '#components/Filters/FilterMenu';
import { FilterSection } from '#components/Filters/FilterSection';
import { AttributeName } from './AttributeName';
import {
  countVisitorFilters,
  getAttributeValues,
  toggleAttributeValue,
  toggleIdentity,
} from './visitorFilterUtils';

/** Choice of the users without the attribute. A value is never empty. */
const NOT_SET_CHOICE = '';

type VisitorFilterMenuProps = {
  /** Visitors to keep, `undefined` for everyone but the team. */
  filter: VisitorFilter | undefined;
  onFilterChange: (filter: VisitorFilter | undefined) => void;
};

/**
 * Filters the Analytics page by identity, and by any attribute the app gives
 * to `identify()`: the sections follow the data of the project.
 */
export const VisitorFilterMenu: FC<VisitorFilterMenuProps> = ({
  filter,
  onFilterChange,
}) => {
  const content = useIntlayer('visitor-filter');
  const { data } = useGetVisitorAttributes();
  const attributes: VisitorAttributes = data?.data ?? [];
  const identityChoices: FilterChoice<VisitorIdentityFilter>[] = [
    { value: 'signedIn', label: content.signedInUsers },
    { value: 'anonymous', label: content.anonymous },
    { value: TEAM_PROFILE, label: content.team },
  ];

  return (
    <FilterMenu
      appliedCount={countVisitorFilters(filter)}
      onClear={() => onFilterChange(undefined)}
    >
      <FilterSection title={content.identity}>
        <FilterChoiceList
          name="visitor-identity"
          choices={identityChoices}
          selected={filter?.identity ? [filter.identity] : []}
          onToggle={(identity) =>
            onFilterChange(toggleIdentity(filter, identity))
          }
        />
      </FilterSection>
      {attributes.map(({ name, rows }) => (
        <FilterSection key={name} title={<AttributeName name={name} />}>
          <FilterChoiceList
            name={`visitor-${name}`}
            choices={[
              ...rows.map(({ key }) => ({
                value: key,
                label: <bdi>{key}</bdi>,
              })),
              { value: NOT_SET_CHOICE, label: content.notSet },
            ]}
            selected={getAttributeValues(filter, name).map(
              (value) => value ?? NOT_SET_CHOICE
            )}
            onToggle={(value) =>
              onFilterChange(toggleAttributeValue(filter, name, value || null))
            }
          />
        </FilterSection>
      ))}
    </FilterMenu>
  );
};
