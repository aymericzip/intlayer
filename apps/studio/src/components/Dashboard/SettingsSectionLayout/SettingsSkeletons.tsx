import { Container } from '@intlayer/design-system/container';
import type { FC, PropsWithChildren } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';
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
      <Skeleton className="h-8 w-full rounded-xl" />
    </SkeletonGroup>
  </SettingsCard>
);

/**
 * Settings page still loading: the banner of the project or organization
 * (`children`) above the first section.
 */
export const SettingsPageSkeleton: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex w-full flex-1 flex-col gap-8 self-start">
    <Container
      roundedSize="3xl"
      padding="lg"
      border
      borderColor="neutral"
      className="w-full"
    >
      <SkeletonGroup className="flex w-full flex-wrap items-center gap-x-12 gap-y-6">
        {children}
      </SkeletonGroup>
    </Container>
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4">
      <SettingsFormSkeleton />
    </div>
  </div>
);
