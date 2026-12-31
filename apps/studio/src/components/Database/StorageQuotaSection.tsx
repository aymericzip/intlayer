import { useGetOrganizationStorage } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  ChartColumn as BarChart3,
  HardDrive,
} from '@intlayer/design-system/icons';
import { App_Dashboard_Organization_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { StorageGauge } from './TableList/StorageGauge';
import {
  formatBytes,
  getCountedStorageBytes,
  STORAGE_WARNING_RATIO,
} from './utils/storage';

/**
 * Storage part of the navbar usage panel: the gauge and a link to the detail
 * by table. Renders nothing until the backend serves it.
 */
export const StorageQuotaSection: FC = () => {
  const { locale } = useLocale();
  const { storageGauge } = useIntlayer('database-tables-page');
  const { data: storageResponse } = useGetOrganizationStorage();
  const navigate = useLocalizedNavigate();

  const storage = storageResponse?.data;

  if (!storage) return null;

  return (
    <div className="flex flex-col gap-6">
      <span className="flex items-center gap-2 font-semibold">
        <HardDrive className="size-4" />
        {storageGauge.title}
      </span>

      <StorageGauge storage={storage} />

      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
        <dt className="text-text/70">{storageGauge.databaseLabel}</dt>
        <dd>
          <bdi dir="ltr">{formatBytes(storage.usedBytes, locale)}</bdi>
        </dd>
        <dt className="text-text/70">{storageGauge.assetsLabel}</dt>
        <dd>
          <bdi dir="ltr">{formatBytes(storage.assetsBytes ?? 0, locale)}</bdi>
        </dd>
      </dl>

      <Button
        label={storageGauge.detailsButton.label.value}
        color="text"
        variant="outline"
        Icon={BarChart3}
        isFullWidth
        onClick={() =>
          navigate({ to: App_Dashboard_Organization_Path, hash: 'plan' })
        }
      >
        {storageGauge.detailsButton.text}
      </Button>
    </div>
  );
};
