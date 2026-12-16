import { useGetOrganizationStorage } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { App_Dashboard_Organization_Path } from '@intlayer/design-system/routes';
import { BarChart3, HardDrive } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { QuotaRing } from '#components/QuotaRing/QuotaRing';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { StorageGauge } from './TableList/StorageGauge';
import {
  formatBytes,
  getCountedStorageBytes,
  STORAGE_WARNING_RATIO,
} from './utils/storage';

const DROPDOWN_IDENTIFIER = 'storage-quota';

/**
 * Navbar storage indicator, next to the AI credits one: a ring filled with
 * the storage used against the plan; hovering it shows the gauge and a link
 * to the detail by table. Renders nothing until the backend serves it.
 */
export const StorageQuotaDropdown: FC = () => {
  const { locale } = useLocale();
  const { storageGauge } = useIntlayer('database-tables-page');
  const { data: storageResponse } = useGetOrganizationStorage();
  const navigate = useLocalizedNavigate();

  const storage = storageResponse?.data;

  if (!storage) return null;

  const hasLimit = storage.limitBytes !== null && storage.limitBytes > 0;
  const usageRatio = hasLimit
    ? Math.min(1, getCountedStorageBytes(storage) / (storage.limitBytes ?? 1))
    : 0;

  return (
    <DropDown identifier={DROPDOWN_IDENTIFIER}>
      <DropDown.Trigger
        identifier={DROPDOWN_IDENTIFIER}
        label={storageGauge.title.value}
        variant="hoverable"
        color="text"
        size="icon-md"
      >
        {hasLimit ? (
          <QuotaRing
            usageRatio={usageRatio}
            warningRatio={STORAGE_WARNING_RATIO}
          />
        ) : (
          <HardDrive className="size-4" />
        )}
      </DropDown.Trigger>

      <DropDown.Panel
        identifier={DROPDOWN_IDENTIFIER}
        align="end"
        isOverable
        isFocusable
      >
        <Container
          padding="lg"
          transparency="none"
          roundedSize="2xl"
          className="w-80 max-w-[calc(100vw-2rem)] gap-6 border border-text/10"
        >
          <span className="flex items-center gap-2 font-semibold">
            <HardDrive className="size-4" />
            {storageGauge.title}
          </span>

          <StorageGauge storage={storage} />

          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
            <dt className="text-text/70">{storageGauge.databaseLabel}</dt>
            <dd>{formatBytes(storage.usedBytes, locale)}</dd>
            <dt className="text-text/70">{storageGauge.assetsLabel}</dt>
            <dd>{formatBytes(storage.assetsBytes ?? 0, locale)}</dd>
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
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
