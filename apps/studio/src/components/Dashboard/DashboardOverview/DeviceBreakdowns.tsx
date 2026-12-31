import {
  DEVICE_TYPES,
  type DeviceTrait,
  type VisitorDevices,
} from '@intlayer/backend-contract/analytics';
import { BreakdownList } from '@intlayer/design-system/breakdown-list';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';

type DeviceTraitValueProps = {
  trait: DeviceTrait;
  value: string;
};

/** Value of a trait: the device types are translated, the names are not. */
const DeviceTraitValue: FC<DeviceTraitValueProps> = ({ trait, value }) => {
  const { deviceTypes } = useIntlayer('dashboard-audience');

  if (trait === 'screenSize') {
    return <bdi dir="ltr">{value.replace('x', ' × ')}</bdi>;
  }

  const deviceType =
    trait === 'deviceType' && DEVICE_TYPES.find((type) => type === value);

  return deviceType ? deviceTypes[deviceType] : <bdi>{value}</bdi>;
};

type DeviceBreakdownsProps = {
  devices: VisitorDevices;
};

/**
 * Visitors by type of device, operating system, browser and screen size. The
 * screen size is only known with `analytics.deviceSignature`.
 */
export const DeviceBreakdowns: FC<DeviceBreakdownsProps> = ({ devices }) => {
  const { devicesTitle, deviceTraits, usersUnit, viewsUnit, breakdownEmpty } =
    useIntlayer('dashboard-audience');
  const { locale } = useLocale();

  return (
    <div className="flex flex-col gap-6 border-t border-neutral/20 pt-10">
      <h3 className="text-base font-medium text-text">{devicesTitle}</h3>
      <div
        className={cn(
          'grid grid-cols-1 gap-x-16 gap-y-10 sm:grid-cols-2',
          devices.length > 3 ? 'xl:grid-cols-4' : 'lg:grid-cols-3'
        )}
      >
        {devices.map(({ name, rows }) => (
          <div key={name} className="flex min-w-0 flex-col gap-4">
            <h4 className="text-sm text-neutral">{deviceTraits[name]}</h4>
            <BreakdownList
              locale={locale}
              rows={rows.map(({ key, users, views }) => ({
                label: (
                  <span className="truncate">
                    <DeviceTraitValue trait={name} value={key} />
                  </span>
                ),
                users,
                views,
              }))}
              getUsersLabel={(count) => usersUnit(count).value}
              getViewsLabel={(count) => viewsUnit(count).value}
              emptyLabel={breakdownEmpty}
              metric="users"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
