import { useGetAnalyticsDomains } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FilterChoiceList } from '#components/Filters/FilterChoiceList';
import { FilterSection } from '#components/Filters/FilterSection';

type DomainFilterSectionProps = {
  /** Domains the visitors are filtered by. */
  selected: string[];
  onToggle: (domain: string) => void;
};

/** Filters the visitors by domain, once several are visited. */
export const DomainFilterSection: FC<DomainFilterSectionProps> = ({
  selected,
  onToggle,
}) => {
  const { domain: title } = useIntlayer('visitor-filter');
  const { data } = useGetAnalyticsDomains();
  // A domain without recent visits stays listed while it is selected
  const domains = [...new Set([...(data?.data ?? []), ...selected])];

  if (domains.length <= 1 && selected.length === 0) return null;

  return (
    <FilterSection title={title}>
      <FilterChoiceList
        name="visitor-domain"
        choices={domains.map((domain) => ({
          value: domain,
          label: <bdi>{domain}</bdi>,
        }))}
        selected={selected}
        onToggle={onToggle}
      />
    </FilterSection>
  );
};
