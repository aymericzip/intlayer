import type {
  VisitorFilter,
  VisitorIdentityFilter,
  VisitorTeamFilter,
} from '@intlayer/backend-contract/analytics';
import {
  useGetVisitorAttributes,
  useSession,
} from '@intlayer/design-system/api';
import { Select } from '@intlayer/design-system/select';
import { getLocaleName } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { FilterChoiceList } from '#components/Filters/FilterChoiceList';
import { FilterMenu } from '#components/Filters/FilterMenu';
import { FilterSection } from '#components/Filters/FilterSection';
import { AttributeName } from './AttributeName';
import { AttributeRangeSelect } from './AttributeRangeSelect';
import { AttributeValue } from './AttributeValue';
import { DomainFilterSection } from './DomainFilterSection';
import {
  countVisitorFilters,
  getAttributeRange,
  getAttributeValues,
  listAttributeChoices,
  selectAttributeRange,
  selectIdentity,
  selectTeam,
  toggleAttributeValue,
  toggleDomain,
  toggleLocale,
} from './visitorFilterUtils';

/** Choice of the select that applies no filter: an item cannot be empty. */
const DEFAULT_CHOICE = 'default';

/** Choice of the users without the attribute. A value is never empty. */
const NOT_SET_CHOICE = '';

type VisitorFilterProps = {
  /** Visitors to keep, `undefined` for everyone but the team. */
  filter: VisitorFilter | undefined;
  onFilterChange: (filter: VisitorFilter | undefined) => void;
};

/**
 * Sections filtering the visitors by language, by domain, by identity, by team,
 * and by any attribute the app gives to `identify()`: they follow the data of the project.
 */
export const VisitorFilterSections: FC<VisitorFilterProps> = ({
  filter,
  onFilterChange,
}) => {
  const content = useIntlayer('visitor-filter');
  const { data } = useGetVisitorAttributes();
  const { session } = useSession();
  const { locale: displayLocale } = useLocale();
  const locales =
    session?.project?.configuration?.internationalization?.locales ?? [];

  return (
    <>
      {locales.length > 1 && (
        <FilterSection title={content.language}>
          <FilterChoiceList
            name="visitor-language"
            choices={locales.map((locale) => ({
              value: String(locale),
              label: getLocaleName(locale, displayLocale),
            }))}
            selected={filter?.locales ?? []}
            onToggle={(locale) => onFilterChange(toggleLocale(filter, locale))}
          />
        </FilterSection>
      )}
      <DomainFilterSection
        selected={filter?.domains ?? []}
        onToggle={(domain) => onFilterChange(toggleDomain(filter, domain))}
      />
      <FilterSection title={content.identity}>
        <Select
          value={filter?.identity ?? DEFAULT_CHOICE}
          onValueChange={(value) =>
            onFilterChange(
              selectIdentity(
                filter,
                value === DEFAULT_CHOICE
                  ? undefined
                  : (value as VisitorIdentityFilter)
              )
            )
          }
        >
          <Select.Trigger aria-label={content.identity.value}>
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            <Select.Item value={DEFAULT_CHOICE}>
              {content.allVisitors}
            </Select.Item>
            <Select.Item value="signedIn">{content.signedInUsers}</Select.Item>
            <Select.Item value="anonymous">{content.anonymous}</Select.Item>
          </Select.Content>
        </Select>
      </FilterSection>
      <FilterSection title={content.team}>
        <Select
          value={filter?.team ?? DEFAULT_CHOICE}
          onValueChange={(value) =>
            onFilterChange(
              selectTeam(
                filter,
                value === DEFAULT_CHOICE
                  ? undefined
                  : (value as VisitorTeamFilter)
              )
            )
          }
        >
          <Select.Trigger aria-label={content.team.value}>
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            <Select.Item value={DEFAULT_CHOICE}>
              {content.teamExcluded}
            </Select.Item>
            <Select.Item value="included">{content.teamIncluded}</Select.Item>
            <Select.Item value="only">{content.teamOnly}</Select.Item>
          </Select.Content>
        </Select>
      </FilterSection>
      {listAttributeChoices(data?.data ?? [], filter).map(
        ({ name, values, brackets }) => {
          const selected = getAttributeValues(filter, name);

          return (
            <FilterSection key={name} title={<AttributeName name={name} />}>
              {brackets ? (
                <AttributeRangeSelect
                  name={`visitor-${name}`}
                  brackets={brackets}
                  range={getAttributeRange(filter, name, brackets)}
                  onRangeChange={(range) =>
                    onFilterChange(
                      selectAttributeRange(filter, name, brackets, range)
                    )
                  }
                  isNotSetSelected={selected.includes(null)}
                  onNotSetToggle={() =>
                    onFilterChange(toggleAttributeValue(filter, name, null))
                  }
                />
              ) : (
                <FilterChoiceList
                  name={`visitor-${name}`}
                  choices={[
                    ...values.map((value) => ({
                      value,
                      label: <AttributeValue name={name} value={value} />,
                    })),
                    { value: NOT_SET_CHOICE, label: content.notSet },
                  ]}
                  selected={selected.map((value) => value ?? NOT_SET_CHOICE)}
                  onToggle={(value) =>
                    onFilterChange(
                      toggleAttributeValue(filter, name, value || null)
                    )
                  }
                />
              )}
            </FilterSection>
          );
        }
      )}
    </>
  );
};

/** Filter button of an Analytics view, for its visitors only. */
export const VisitorFilterMenu: FC<VisitorFilterProps> = ({
  filter,
  onFilterChange,
}) => (
  <FilterMenu
    appliedCount={countVisitorFilters(filter)}
    onClear={() => onFilterChange(undefined)}
  >
    <VisitorFilterSections filter={filter} onFilterChange={onFilterChange} />
  </FilterMenu>
);
