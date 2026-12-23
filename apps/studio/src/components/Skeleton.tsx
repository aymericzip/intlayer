import { Container } from '@intlayer/design-system/container';
import { cn } from '@intlayer/design-system/utils';
import type { FC, HTMLAttributes, PropsWithChildren } from 'react';

/** Block standing for a content still loading, sized by its classes. */
export const Skeleton: FC<HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    aria-hidden
    className={cn(
      'animate-pulse rounded-md bg-neutral/10 motion-reduce:animate-none',
      className
    )}
    {...props}
  />
);

/** Makes an element pulse as one, instead of block by block. */
export const SKELETON_GROUP_CLASS_NAME =
  'animate-pulse motion-reduce:animate-none [&_.animate-pulse]:animate-none';

type SkeletonGroupProps = PropsWithChildren<{ className?: string }>;

/** Pulses its blocks together, and hides them from assistive technologies. */
export const SkeletonGroup: FC<SkeletonGroupProps> = ({
  className,
  children,
}) => (
  <div aria-hidden className={cn(SKELETON_GROUP_CLASS_NAME, className)}>
    {children}
  </div>
);

type SkeletonTextProps = {
  /** Number of lines, the last one being shorter. */
  lines?: number;
  className?: string;
};

/** Paragraph of `text-sm` lines still loading. */
export const SkeletonText: FC<SkeletonTextProps> = ({
  lines = 3,
  className,
}) => (
  <div className={cn('flex w-full flex-col', className)}>
    {Array.from({ length: lines }, (_, lineIndex) => (
      <Skeleton
        // oxlint-disable-next-line react/no-array-index-key -- static placeholder
        key={lineIndex}
        className={cn(
          'my-1 h-3 w-full',
          lines > 1 && lineIndex === lines - 1 && 'w-2/3'
        )}
      />
    ))}
  </div>
);

/** Widths of the lines of a code block. */
const CODE_LINE_CLASS_NAMES = [
  'w-1/4',
  'ms-4 w-2/5',
  'ms-8 w-1/2',
  'ms-8 w-1/3',
  'ms-4 w-1/4',
  'ms-4 w-3/5',
  'ms-8 w-2/5',
  'w-1/6',
] as const;

/** Code block still loading. */
export const SkeletonCode: FC<{ className?: string }> = ({ className }) => (
  <SkeletonGroup className={cn('flex flex-col gap-2', className)}>
    {CODE_LINE_CLASS_NAMES.map((lineClassName, lineIndex) => (
      // oxlint-disable-next-line react/no-array-index-key -- static placeholder
      <Skeleton key={lineIndex} className={cn('h-3', lineClassName)} />
    ))}
  </SkeletonGroup>
);

/** Rows of a list still loading: a logo, two lines of text and an action. */
export const SkeletonRows: FC<{
  rowCount?: number;
  className?: string;
  rowClassName?: string;
}> = ({ rowCount = 4, className, rowClassName }) => (
  <SkeletonGroup className={cn('flex flex-col', className)}>
    {Array.from({ length: rowCount }, (_, rowIndex) => (
      <div
        // oxlint-disable-next-line react/no-array-index-key -- static placeholder
        key={rowIndex}
        className={cn('flex items-center gap-3 px-4 py-3', rowClassName)}
      >
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-32 max-w-full" />
          <Skeleton className="h-3 w-48 max-w-full" />
        </div>
        <Skeleton className="h-7 w-20 shrink-0 rounded-lg" />
      </div>
    ))}
  </SkeletonGroup>
);

/** Bordered panel of a dashboard page, around the blocks still loading. */
export const SkeletonPanel: FC<SkeletonGroupProps> = ({
  className,
  children,
}) => (
  <Container
    roundedSize="2xl"
    transparency="none"
    border
    borderColor="neutral"
    className={cn('flex flex-col gap-4 p-5', className)}
  >
    {children}
  </Container>
);
