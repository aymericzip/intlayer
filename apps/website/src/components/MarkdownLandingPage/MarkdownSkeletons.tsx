import type { FC, PropsWithChildren } from 'react';
import { ProductSection } from '~/components/ProductLanding/layout';
import {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  WindowSkeleton,
} from '~/components/Skeleton/Skeleton';

type TitledSkeletonProps = PropsWithChildren<{ id?: string }>;

/** Large title with its lead paragraph, over the content of the section. */
const TitledSkeleton: FC<TitledSkeletonProps> = ({ id, children }) => (
  <ProductSection id={id} className="py-16 md:py-28">
    <SkeletonGroup className="mb-12 flex flex-col gap-6 md:mb-16">
      <Skeleton className="h-10 w-full max-w-2xl md:h-14" />
      <SkeletonText lines={2} lineClassName="my-1.5 h-4" className="max-w-xl" />
    </SkeletonGroup>
    {children}
  </ProductSection>
);

/** Rich editor still loading, inside the sheet. */
export const EditorSkeleton: FC = () => (
  <SkeletonGroup className="flex flex-col gap-5 px-5 py-8 md:px-8 md:py-12">
    <Skeleton className="h-8 w-3/5" />
    <SkeletonText />
    <Skeleton className="h-32 w-full rounded-xl" />
    <Skeleton className="h-6 w-2/5" />
    <SkeletonText lines={4} />
  </SkeletonGroup>
);

/** Keeps the `#write` target of the page reachable. */
export const LiveSheetSkeleton: FC = () => (
  <TitledSkeleton id="write">
    <div className="min-h-134 overflow-hidden rounded-2xl border border-text/10 md:grid md:min-h-174 md:grid-cols-2 md:divide-x md:divide-text/10">
      <EditorSkeleton />
      <div className="max-md:hidden">
        <EditorSkeleton />
      </div>
    </div>
  </TitledSkeleton>
);

const ESSAY_SECTIONS = 5;

export const EssaySkeleton: FC = () => (
  <TitledSkeleton>
    <div className="flex flex-col gap-16 md:gap-24">
      {Array.from({ length: ESSAY_SECTIONS }, (_, sectionIndex) => (
        <SkeletonGroup
          key={sectionIndex}
          className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20"
        >
          <div className="flex flex-col gap-5">
            <Skeleton className="h-9 w-4/5" />
            <SkeletonText lines={4} lineClassName="my-2 h-4" />
          </div>
          <Skeleton className="h-88 rounded-2xl" />
        </SkeletonGroup>
      ))}
    </div>
  </TitledSkeleton>
);

export const ServerFlowSkeleton: FC = () => (
  <TitledSkeleton>
    <div className="flex flex-col gap-12 border-s border-text/10 ps-6 md:ps-10 lg:gap-14">
      <WindowSkeleton className="h-80 lg:me-[34%]" />
      <WindowSkeleton className="h-40 lg:mx-[17%]" />
      <WindowSkeleton className="h-80 lg:ms-[34%]" />
    </div>
  </TitledSkeleton>
);

/** Widths of the bars, the lightest renderer first. */
const BUNDLE_BARS = ['w-1/6', 'w-1/3', 'w-1/2', 'w-3/4', 'w-full'] as const;

export const BundleSizesSkeleton: FC = () => (
  <TitledSkeleton id="benchmark">
    <SkeletonGroup className="flex flex-col gap-7">
      {BUNDLE_BARS.map((widthClassName) => (
        <div key={widthClassName} className="flex flex-col gap-2">
          <Skeleton className="my-1 h-4 w-36" />
          <div className={widthClassName}>
            <Skeleton className="h-5 rounded-s-none md:h-7" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  </TitledSkeleton>
);

type RowsSkeletonProps = { rows: number };

/** Centered title over rows, for the comparison and the questions. */
export const RowsSkeleton: FC<RowsSkeletonProps> = ({ rows }) => (
  <div className="border-b border-neutral px-4 py-16 sm:px-6 md:px-12 md:py-24">
    <SkeletonGroup className="mx-auto flex max-w-4xl flex-col items-center gap-10">
      <Skeleton className="h-9 w-full max-w-md" />
      <div className="w-full divide-y divide-neutral/30">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div key={rowIndex} className="flex h-12 items-center gap-8">
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-3.5 flex-1 max-md:hidden" />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  </div>
);
