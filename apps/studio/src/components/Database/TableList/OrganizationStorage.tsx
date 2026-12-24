import { useGetOrganizationStorage } from '@intlayer/design-system/api';
import { Td, Th, Tr } from '@intlayer/design-system/table';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { SettingsCard } from '#components/Dashboard/SettingsSectionLayout/SettingsCard';
import { SettingsHeader } from '#components/Dashboard/SettingsSectionLayout/SettingsHeader';
import { DatabaseTable } from '../DatabaseTable';
import { formatBytes } from '../utils/storage';
import { StorageGauge } from './StorageGauge';

/**
 * Storage of the organization on its page (spec §11.1): gauge, then the
 * detail by project, environment and table, largest first. Renders nothing
 * until the backend serves it.
 */
export const OrganizationStorage: FC = () => {
  const { locale } = useLocale();
  const { organizationStorage } = useIntlayer('database-tables-page');
  const storageQuery = useGetOrganizationStorage();
  const storage = storageQuery.data?.data;

  if (!storage) return null;

  const numberFormat = new Intl.NumberFormat(locale);
  const breakdown = [...storage.breakdown].sort(
    (first, second) => second.storageBytes - first.storageBytes
  );

  return (
    <SettingsCard>
      <section
        className="flex w-full flex-col gap-4"
        aria-label={organizationStorage.title.value}
      >
        <SettingsHeader title={organizationStorage.title} />
        <StorageGauge storage={storage} />
        {breakdown.length > 0 && (
          <div className="overflow-x-auto">
            <DatabaseTable>
              <thead>
                <tr>
                  <Th scope="col">{organizationStorage.project}</Th>
                  <Th scope="col">{organizationStorage.environment}</Th>
                  <Th scope="col">{organizationStorage.table}</Th>
                  <Th scope="col">{organizationStorage.records}</Th>
                  <Th scope="col">{organizationStorage.size}</Th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((entry) => (
                  <Tr
                    key={`${entry.projectId}-${entry.environmentId ?? 'production'}-${entry.table}`}
                  >
                    <Td>{entry.projectName}</Td>
                    <Td>{entry.environmentName}</Td>
                    <Td>
                      <span dir="ltr">{formatFieldLabel(entry.table)}</span>
                    </Td>
                    <Td>{numberFormat.format(entry.recordCount)}</Td>
                    <Td>{formatBytes(entry.storageBytes, locale)}</Td>
                  </Tr>
                ))}
              </tbody>
            </DatabaseTable>
          </div>
        )}
      </section>
    </SettingsCard>
  );
};
