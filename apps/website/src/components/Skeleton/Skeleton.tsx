import { cn } from '@intlayer/design-system/utils';
import type { FC, HTMLAttributes, PropsWithChildren } from 'react';

/** Block standing for a content still loading, sized by its classes. */
export const Skeleton: FC<HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => <div className={cn('rounded-md bg-neutral/15', className)} {...props} />;

type SkeletonGroupProps = PropsWithChildren<{ className?: string }>;

/** Pulses its blocks together, and hides them from assistive technologies. */
export const SkeletonGroup: FC<SkeletonGroupProps> = ({
  className,
  children,
}) => (
  <div aria-hidden className={cn('animate-pulse', className)}>
    {children}
  </div>
);

type SkeletonTextProps = {
  /** Number of lines, the last one being shorter. */
  lines?: number;
  className?: string;
  /** Height of a line and of the space under it. */
  lineClassName?: string;
};

/** Paragraph still loading. */
export const SkeletonText: FC<SkeletonTextProps> = ({
  lines = 3,
  className,
  lineClassName,
}) => (
  <div className={cn('flex w-full flex-col', className)}>
    {Array.from({ length: lines }, (_, lineIndex) => (
      <Skeleton
        key={lineIndex}
        className={cn(
          'my-1 h-3 w-full',
          lineClassName,
          lines > 1 && lineIndex === lines - 1 && 'w-2/3'
        )}
      />
    ))}
  </div>
);

type WindowSkeletonProps = { className?: string };

/** Lines of code or of a document, as widths. */
const WINDOW_LINES = [
  'w-2/5',
  'w-3/5',
  'w-1/3',
  'w-1/2',
  'w-3/4',
  'w-2/5',
  'w-1/4',
] as const;

/** Application window still loading: a title bar over a few lines. */
export const WindowSkeleton: FC<WindowSkeletonProps> = ({ className }) => (
  <div
    aria-hidden
    className={cn(
      'overflow-hidden rounded-2xl border border-text/10 bg-background shadow-lg',
      className
    )}
  >
    <div className="flex h-10 items-center gap-1.5 border-b border-text/10 px-4">
      <Skeleton className="size-2.5 rounded-full" />
      <Skeleton className="size-2.5 rounded-full" />
      <Skeleton className="size-2.5 rounded-full" />
    </div>
    <SkeletonGroup className="flex flex-col gap-4 p-5 md:p-8">
      {WINDOW_LINES.map((widthClassName, lineIndex) => (
        // oxlint-disable-next-line react/no-array-index-key -- static placeholder
        <Skeleton key={lineIndex} className={cn('h-3', widthClassName)} />
      ))}
    </SkeletonGroup>
  </div>
);
