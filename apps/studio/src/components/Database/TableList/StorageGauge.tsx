import type { OrganizationStorageAPI } from '@intlayer/backend-contract/database';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { App_Pricing_Path } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { UsageMeter } from '#components/UsageMeter/UsageMeter';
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
  /** Replaces the default title, e.g. where the organization is obvious. */
  title?: ReactNode;
  /** Shows the share of the database and of the assets under the bar. */
  isBreakdownVisible?: boolean;
  className?: string;
};

/**
 * Storage used by the organization against the limit of its plan, with a
 * link to the plans (UI-13). Unlimited plans show the volume only.
 */
export const StorageGauge: FC<StorageGaugeProps> = ({
  storage,
  title,
  isBreakdownVisible = false,
  className,
}) => {
  const { locale } = useLocale();
  const { storageGauge } = useIntlayer('database-tables-page');
  // Records and assets share the limit of the plan
  const countedBytes = getCountedStorageBytes(storage);
  const level = getStorageLevel(countedBytes, storage.limitBytes);
  const isUnlimited = level === 'unlimited';
  const formatSize = (bytes: number) => formatBytes(bytes, locale);
  const used = <AnimatedNumber value={countedBytes} format={formatSize} />;
  const ratio =
    storage.limitBytes && storage.limitBytes > 0
      ? Math.min(countedBytes / storage.limitBytes, 1)
      : 0;

  return (
    <section
      aria-label={storageGauge.title.value}
      className={cn('flex flex-col gap-3', className)}
    >
      <UsageMeter
        accessibleLabel={storageGauge.title.value}
        label={title ?? storageGauge.title}
        value={
          isUnlimited ? (
            storageGauge.unlimited({ used })
          ) : (
            // A size and its unit would be split apart in RTL
            <bdi dir="ltr">
              {storageGauge.usage({
                used,
                limit: formatSize(storage.limitBytes ?? 0),
              })}
            </bdi>
          )
        }
        ratio={isUnlimited ? undefined : ratio}
        level={isUnlimited ? 'normal' : level}
        footnote={
          isBreakdownVisible && (
            <>
              {storageGauge.databaseLabel}{' '}
              <bdi dir="ltr">
                <AnimatedNumber value={storage.usedBytes} format={formatSize} />
              </bdi>
              {' · '}
              {storageGauge.assetsLabel}{' '}
              <bdi dir="ltr">
                <AnimatedNumber
                  value={storage.assetsBytes ?? 0}
                  format={formatSize}
                />
              </bdi>
            </>
          )
        }
      />
      {(level === 'warning' || level === 'full') && (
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
    </section>
  );
};
