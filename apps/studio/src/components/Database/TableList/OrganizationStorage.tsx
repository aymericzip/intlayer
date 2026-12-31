import { useGetOrganizationStorage } from '@intlayer/design-system/api';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { SettingsCard, SettingsHeader } from '@intlayer/design-system/studio';
import { Td, Th, Tr } from '@intlayer/design-system/table';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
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
  const formatNumber = useNumber();
  const { organizationStorage } = useIntlayer('database-tables-page');
  const storageQuery = useGetOrganizationStorage();
  const storage = storageQuery.data?.data;

  if (!storage) return null;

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
          <ScrollFade orientation="horizontal">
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
          </ScrollFade>
        )}
      </section>
    </SettingsCard>
  );
};
