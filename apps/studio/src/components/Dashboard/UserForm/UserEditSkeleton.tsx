import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';
import { SettingsCard } from '../SettingsSectionLayout';
import {
  FieldSkeleton,
  SettingsFormSkeleton,
} from '../SettingsSectionLayout/SettingsSkeletons';

/** Placeholder with the layout of `UserEditForm`. */
export const UserEditSkeleton: FC = () => (
  <div className="grid w-full min-w-0 justify-evenly gap-x-5 gap-y-4 max-md:grid-cols-1 md:grid-cols-[8fr_7fr] lg:gap-x-16">
    <div className="mb-auto flex min-w-0 flex-col gap-4">
      <SettingsCard>
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 shrink-0 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-52" />
          </div>
        </div>
      </SettingsCard>
      <SettingsFormSkeleton fieldCount={3} />
    </div>
    <SettingsCard className="mb-auto">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FieldSkeleton />
        <FieldSkeleton />
      </div>
    </SettingsCard>
  </div>
);
