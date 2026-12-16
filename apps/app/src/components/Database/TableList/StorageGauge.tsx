import type { OrganizationStorageAPI } from '@intlayer/backend-contract/database';
import { App_Pricing_Path } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import {
  formatBytes,
  getCountedStorageBytes,
  getStorageLevel,
} from '../utils/storage';

type StorageGaugeProps = {
  storage: Pick<
    OrganizationStorageAPI,
    'usedBytes' | 'assetsBytes' | 'limitBytes'
  >;
  className?: string;
};

/** Color of the bar per level: orange from 80 %, red from 100 % (UI-13). */
const BAR_CLASS_NAMES = {
  normal: 'bg-text',
  warning: 'bg-warning',
  full: 'bg-error',
  unlimited: 'bg-text',
} as const;

/**
 * Storage used by the organization against the limit of its plan, with a
 * link to the plans (UI-13). Unlimited plans show the volume only.
 */
export const StorageGauge: FC<StorageGaugeProps> = ({ storage, className }) => {
  const { locale } = useLocale();
  const { storageGauge } = useIntlayer('database-tables-page');
  // Records and assets share the limit of the plan
  const countedBytes = getCountedStorageBytes(storage);
  const level = getStorageLevel(countedBytes, storage.limitBytes);
  const usedText = formatBytes(countedBytes, locale);
  const ratio =
    storage.limitBytes && storage.limitBytes > 0
      ? Math.min(countedBytes / storage.limitBytes, 1)
      : 0;

  return (
    <section
      aria-label={storageGauge.title.value}
      className={cn('flex flex-col gap-2', className)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="text-text/70">{storageGauge.title}</span>
        <span>
          {level === 'unlimited'
            ? storageGauge.unlimited({ used: usedText })
            : storageGauge.usage({
                used: usedText,
                limit: formatBytes(storage.limitBytes ?? 0, locale),
              })}
        </span>
      </div>
      {level !== 'unlimited' && (
        <>
          <meter
            className="sr-only"
            aria-label={storageGauge.title.value}
            value={ratio}
          />
          <div
            aria-hidden
            className="h-1.5 w-full overflow-hidden rounded-full bg-neutral/20"
          >
            <div
              className={cn('h-full rounded-full', BAR_CLASS_NAMES[level])}
              style={{ width: `${ratio * 100}%` }}
            />
          </div>
          {level !== 'normal' && (
            <p
              className={cn(
                'text-sm',
                level === 'full' ? 'text-error' : 'text-warning'
              )}
            >
              {level === 'full' ? storageGauge.full : storageGauge.warning}{' '}
              <Link
                to={App_Pricing_Path}
                label={storageGauge.upgrade.value}
                color="text"
                underlined
              >
                {storageGauge.upgrade}
              </Link>
            </p>
          )}
        </>
      )}
    </section>
  );
};
