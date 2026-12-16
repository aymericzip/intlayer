import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import { useGetDatabaseMigrations } from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';

type TableBannersProps = {
  table: Pick<DatabaseTableAPI, 'name' | 'status' | 'migrationId'>;
  isStorageFull: boolean;
};

/**
 * Banners of a table: schema migration with its progress, writes disabled
 * (UI-27); storage quota reached, deletion still possible (UI-28).
 */
export const TableBanners: FC<TableBannersProps> = ({
  table,
  isStorageFull,
}) => {
  const { locale } = useLocale();
  const { banners } = useIntlayer('database-records');
  const isMigrating = table.status === 'migrating';
  const migrationsQuery = useGetDatabaseMigrations(
    { table: table.name },
    { enabled: isMigrating }
  );
  const migration = migrationsQuery.data?.data?.migrations.find(
    (candidate) => candidate.id === table.migrationId
  );
  const numberFormat = new Intl.NumberFormat(locale);

  return (
    <>
      {isMigrating && (
        <Container
          roundedSize="xl"
          border
          borderColor="warning"
          padding="md"
          gap="sm"
          role="status"
        >
          <p className="text-sm font-medium">{banners.migratingTitle}</p>
          <p className="text-sm text-neutral">{banners.migratingDescription}</p>
          {migration && (
            <p className="text-sm">
              {banners.migrationProgress({
                processed: numberFormat.format(migration.processed),
                total: numberFormat.format(migration.total),
              })}
            </p>
          )}
        </Container>
      )}
      {isStorageFull && (
        <Container
          roundedSize="xl"
          border
          borderColor="error"
          padding="md"
          gap="sm"
          role="status"
        >
          <p className="text-sm font-medium">{banners.storageFullTitle}</p>
          <p className="text-sm text-neutral">
            {banners.storageFullDescription}
          </p>
        </Container>
      )}
    </>
  );
};
