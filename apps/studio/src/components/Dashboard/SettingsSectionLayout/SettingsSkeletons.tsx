import { Container } from '@intlayer/design-system/container';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';
import {
  SETTINGS_BANNER_FOOTER_CLASS_NAME,
  SETTINGS_BANNER_HEADER_CLASS_NAME,
  SETTINGS_WIDTH_CLASS_NAME,
} from './SettingsBanner';
import { SettingsCard } from './SettingsCard';

/** Label and input still loading. */
export const FieldSkeleton: FC = () => (
  <div className="flex w-full flex-col gap-2">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-9 w-full rounded-xl" />
  </div>
);

/** Settings form still loading: its title, its fields and its button. */
export const SettingsFormSkeleton: FC<{ fieldCount?: number }> = ({
  fieldCount = 2,
}) => (
  <SettingsCard>
    <SkeletonGroup className="flex w-full flex-col gap-5 py-1">
      <Skeleton className="h-6 w-40" />
      {Array.from({ length: fieldCount }, (_, fieldIndex) => (
        // oxlint-disable-next-line react/no-array-index-key -- static placeholder
        <FieldSkeleton key={fieldIndex} />
      ))}
      <Skeleton className="h-8 w-28 self-end rounded-xl" />
    </SkeletonGroup>
  </SettingsCard>
);

type SettingsPageSkeletonProps = {
  /** End of the identity row of the banner. */
  aside?: ReactNode;
  /** Details of the banner. */
  children?: ReactNode;
};

/**
 * Settings page still loading: the banner of the project or organization
 * above the first section.
 */
export const SettingsPageSkeleton: FC<SettingsPageSkeletonProps> = ({
  aside,
  children,
}) => (
  <div className="flex w-full flex-1 flex-col gap-8 self-start">
    <Container
      roundedSize="3xl"
      padding="none"
      border
      borderColor="neutral"
      className={cn(SETTINGS_WIDTH_CLASS_NAME, 'overflow-hidden')}
    >
      <SkeletonGroup className="w-full">
        <div className={SETTINGS_BANNER_HEADER_CLASS_NAME}>
          <Skeleton className="size-16 shrink-0 rounded-2xl" />
          <div className="flex min-w-0 flex-1 basis-56 flex-col gap-2">
            <Skeleton className="h-9 w-48 max-w-full" />
            <Skeleton className="h-4 w-32" />
          </div>
          {aside && <div className="shrink-0 self-end">{aside}</div>}
        </div>
        <div className={SETTINGS_BANNER_FOOTER_CLASS_NAME}>{children}</div>
      </SkeletonGroup>
    </Container>
    <div className={cn(SETTINGS_WIDTH_CLASS_NAME, 'flex flex-col gap-4')}>
      <SettingsFormSkeleton />
    </div>
  </div>
);
