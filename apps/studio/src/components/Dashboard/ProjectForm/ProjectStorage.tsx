import { useGetOrganizationStorage } from '@intlayer/design-system/api';
import { Td, Th, Tr } from '@intlayer/design-system/table';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { DatabaseTable } from '#components/Database/DatabaseTable';
import { StorageGauge } from '#components/Database/TableList/StorageGauge';
import { formatBytes } from '#components/Database/utils/storage';
import { UsageMeter } from '#components/UsageMeter/UsageMeter';
import { SettingsCard } from '../SettingsSectionLayout/SettingsCard';
import { SettingsHeader } from '../SettingsSectionLayout/SettingsHeader';

type ProjectStorageProps = { projectId: string };

/**
 * Storage of the project (records and assets), next to the limit of the plan
 * its organization shares, then its tables. Renders nothing until loaded.
 */
export const ProjectStorage: FC<ProjectStorageProps> = ({ projectId }) => {
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const { title, projectTotal } = useIntlayer('project-storage');
  const { organizationStorage, storageGauge } = useIntlayer(
    'database-tables-page'
  );
  const { data: storageResponse } = useGetOrganizationStorage();
  const storage = storageResponse?.data;

  if (!storage) return null;

  const tables = storage.breakdown
    .filter((entry) => entry.projectId === projectId)
    .sort((first, second) => second.storageBytes - first.storageBytes);
  const databaseBytes = tables.reduce(
    (sum, entry) => sum + entry.storageBytes,
    0
  );
  const assetsBytes = storage.projectAssetsBytes ?? 0;

  return (
    <SettingsCard>
      <section
        className="flex w-full min-w-0 flex-col gap-6"
        aria-label={title.value}
      >
        <SettingsHeader title={title} />
        <UsageMeter
          accessibleLabel={projectTotal.value}
          label={projectTotal}
          value={
            <bdi dir="ltr">
              {formatBytes(databaseBytes + assetsBytes, locale)}
            </bdi>
          }
          footnote={
            <>
              {storageGauge.databaseLabel}{' '}
              <bdi dir="ltr">{formatBytes(databaseBytes, locale)}</bdi>
              {' · '}
              {storageGauge.assetsLabel}{' '}
              <bdi dir="ltr">{formatBytes(assetsBytes, locale)}</bdi>
            </>
          }
        />
        <StorageGauge storage={storage} />
        {tables.length > 0 && (
          <div className="overflow-x-auto">
            <DatabaseTable>
              <thead>
                <tr>
                  <Th scope="col">{organizationStorage.environment}</Th>
                  <Th scope="col">{organizationStorage.table}</Th>
                  <Th scope="col">{organizationStorage.records}</Th>
                  <Th scope="col">{organizationStorage.size}</Th>
                </tr>
              </thead>
              <tbody>
                {tables.map((entry) => (
                  <Tr
                    key={`${entry.environmentId ?? 'production'}-${entry.table}`}
                  >
                    <Td>{entry.environmentName}</Td>
                    <Td>
                      <span dir="ltr">{formatFieldLabel(entry.table)}</span>
                    </Td>
                    <Td>{formatNumber(entry.recordCount)}</Td>
                    <Td>
                      <bdi dir="ltr">
                        {formatBytes(entry.storageBytes, locale)}
                      </bdi>
                    </Td>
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
