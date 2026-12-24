import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { LibraryChartSkeleton } from '~/components/I18nBenchmark/LibraryChartSkeleton';
import {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  WindowSkeleton,
} from '~/components/Skeleton/Skeleton';

/*
 * One placeholder per lazy section of the home page. Each one repeats the
 * paddings and the grid of its section, so that nothing moves once it loads.
 */

const FEATURE_STEPS = 5;

/** Pinned window beside the texts, or one window under each on small screens. */
export const FeaturesSkeleton: FC = () => (
  <div className="border-b border-neutral px-4 sm:px-6 md:px-12 lg:grid lg:grid-cols-12 lg:gap-12">
    <div className="hidden lg:order-last lg:col-span-7 lg:block">
      <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] items-center">
        <WindowSkeleton className="aspect-5/4 w-full md:aspect-1440/860" />
      </div>
    </div>
    <div className="lg:col-span-5 lg:ps-10">
      {Array.from({ length: FEATURE_STEPS }, (_, stepIndex) => (
        <SkeletonGroup
          key={stepIndex}
          // The first step is longer: the scroll goes through its parts
          className="flex flex-col justify-center gap-3 py-10 md:gap-4 md:py-16 lg:min-h-[90svh] lg:py-10 lg:first:min-h-[200svh] lg:first:justify-start lg:first:pt-[calc(3.5rem+16svh)]"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-4/5" />
          <SkeletonText className="max-w-md" lineClassName="h-4 my-1.5" />
          <WindowSkeleton className="mt-4 aspect-5/4 w-full md:aspect-1440/860 lg:hidden" />
        </SkeletonGroup>
      ))}
    </div>
  </div>
);

const REASONS = 6;

export const WhyToChoseIntlayerSkeleton: FC = () => (
  <div className="border-b border-neutral px-4 py-12 sm:px-6 md:py-10">
    <SkeletonGroup className="flex flex-col gap-6 md:items-center md:gap-10">
      <Skeleton className="h-10 w-80 max-w-full" />
      <div className="grid w-full divide-neutral max-md:divide-y md:mt-3 md:grid-cols-3 md:justify-items-center md:gap-x-2 md:gap-y-10 md:px-3 md:py-2">
        {Array.from({ length: REASONS }, (_, reasonIndex) => (
          <div
            key={reasonIndex}
            className="flex w-full flex-col gap-1 max-md:py-5 md:max-w-100 md:gap-5 md:p-6"
          >
            <div className="flex items-center gap-4">
              <Skeleton className="size-10 shrink-0 rounded-full md:size-12" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <SkeletonText className="ps-14 md:hidden" lines={2} />
            <SkeletonText className="max-md:hidden" />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  </div>
);

const BENCHMARK_METRICS_COUNT = 8;

export const I18nBenchmarkSkeleton: FC = () => (
  <div className="flex flex-col gap-5 border-b px-5 py-10 md:px-10">
    <SkeletonGroup className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex max-w-full flex-col gap-2 py-1">
          <Skeleton className="h-7 w-80 max-w-full" />
          <Skeleton className="h-3.5 w-100 max-w-full" />
          <Skeleton className="h-3.5 w-24 md:hidden" />
        </div>
        <Skeleton className="h-7 w-full rounded-full md:w-md" />
      </div>
      <div className="overflow-hidden">
        <div className="grid min-w-220 grid-cols-8 border-b">
          {Array.from({ length: BENCHMARK_METRICS_COUNT }, (_, metricIndex) => (
            <div key={metricIndex} className="flex flex-col gap-3 pt-2 pb-4">
              <Skeleton className="h-3 w-3/5" />
              <Skeleton className="h-6 w-2/5" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonGroup>
    <LibraryChartSkeleton layout="columns" />
    <SkeletonGroup className="flex h-15 items-start gap-6 pt-2.5 md:h-8">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-3 w-28" />
      <Skeleton className="ms-auto h-3 w-24 max-sm:hidden" />
    </SkeletonGroup>
  </div>
);

/** Widths of the language cards, by line. */
const LANGUAGE_LINES = [
  ['w-28', 'w-24', 'w-44', 'w-40', 'w-64', 'w-28', 'w-36'],
  ['w-64', 'w-56', 'w-40', 'w-28', 'w-44', 'w-32', 'w-24'],
  ['w-24', 'w-24', 'w-72', 'w-28', 'w-44', 'w-36', 'w-28'],
  ['w-56', 'w-32', 'w-40', 'w-44', 'w-28', 'w-40', 'w-24'],
] as const;

export const LanguageSkeleton: FC = () => (
  <div className="overflow-hidden border-b border-neutral py-3">
    <SkeletonGroup className="flex flex-col gap-5 mask-[linear-gradient(to_right,transparent_0,black_170px,black_calc(100%-170px),transparent_100%)] py-3">
      {LANGUAGE_LINES.map((widths, lineIndex) => (
        // oxlint-disable-next-line react/no-array-index-key -- static placeholder
        <div key={lineIndex} className="flex gap-16">
          {widths.map((widthClassName, cardIndex) => (
            <Skeleton
              // oxlint-disable-next-line react/no-array-index-key -- static placeholder
              key={cardIndex}
              className={cn('h-10.5 shrink-0 rounded-lg', widthClassName)}
            />
          ))}
        </div>
      ))}
    </SkeletonGroup>
  </div>
);

export const AuditSkeleton: FC = () => (
  <div className="border-b border-neutral px-4 py-14 md:px-20 md:py-20">
    <SkeletonGroup className="flex flex-col items-center gap-4 md:gap-16">
      <div className="flex w-full flex-col items-center gap-3 py-1 sm:gap-4">
        <Skeleton className="h-8 w-full max-w-lg sm:h-11" />
        <Skeleton className="h-8 w-full max-w-xl sm:h-11" />
        <Skeleton className="h-8 w-2/3 sm:hidden" />
        <Skeleton className="h-8 w-3/4 sm:hidden" />
        <Skeleton className="h-8 w-1/2 sm:hidden" />
      </div>
      <SkeletonText
        className="max-w-2xl items-center md:hidden"
        lines={7}
        lineClassName="my-1.5 h-4"
      />
      <SkeletonText
        className="max-w-2xl items-center max-md:hidden"
        lineClassName="my-1.5 h-4"
      />
      <div className="flex w-full max-w-lg flex-col items-end gap-3 pt-4 md:pt-10">
        <Skeleton className="h-28 w-full rounded-2xl md:h-18" />
        <Skeleton className="h-3.5 w-28" />
      </div>
    </SkeletonGroup>
  </div>
);

const PRODUCT_SLIDES = 10;

/** Front card of the carousel, between the edges of its neighbors. */
export const ProductsSkeleton: FC = () => (
  <div className="flex min-h-[75vh] items-center justify-center overflow-hidden border-b border-neutral py-12">
    <SkeletonGroup className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full items-center justify-center">
        <Skeleton className="-me-4 h-90 flex-1 rounded-4xl opacity-40 max-md:hidden" />
        <div className="relative grid min-h-153 w-[min(52rem,90vw)] shrink-0 grid-rows-[auto_1fr] gap-2.5 rounded-4xl border border-text/10 bg-card p-2.5 md:min-h-101 md:grid-cols-2 md:grid-rows-1">
          <div className="flex flex-col items-start gap-4 p-4 md:p-6">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-8 w-4/5" />
            <SkeletonText lines={4} lineClassName="my-1.5 h-3.5" />
            <Skeleton className="mt-auto h-10 w-36 rounded-full" />
          </div>
          <Skeleton className="min-h-60 rounded-3xl" />
        </div>
        <Skeleton className="-ms-4 h-90 flex-1 rounded-4xl opacity-40 max-md:hidden" />
      </div>
      <div className="flex gap-4">
        {Array.from({ length: PRODUCT_SLIDES }, (_, slideIndex) => (
          <Skeleton key={slideIndex} className="size-2 rounded-full" />
        ))}
      </div>
    </SkeletonGroup>
  </div>
);

export const DemoSkeleton: FC = () => (
  <div className="border-b border-neutral p-16">
    <SkeletonGroup className="mx-auto my-6 flex w-full max-w-250 flex-col gap-5">
      <Skeleton className="h-9 w-60" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 w-120 max-w-full rounded-xl" />
        <Skeleton className="h-9 w-44 rounded-xl" />
      </div>
      <Skeleton className="aspect-16/9 w-full rounded-3xl" />
    </SkeletonGroup>
  </div>
);

/** Avatars of the cloud: size, then place in percent. */
const CONTRIBUTOR_AVATARS = [
  { sizeClassName: 'size-14', start: 24, top: 40 },
  { sizeClassName: 'size-12', start: 17, top: 48 },
  { sizeClassName: 'size-10', start: 30, top: 24 },
  { sizeClassName: 'size-12', start: 33, top: 52 },
  { sizeClassName: 'size-14', start: 12, top: 28 },
  { sizeClassName: 'size-10', start: 22, top: 66 },
  { sizeClassName: 'size-12', start: 20, top: 16 },
  { sizeClassName: 'size-14', start: 39, top: 36 },
  { sizeClassName: 'size-10', start: 8, top: 52 },
  { sizeClassName: 'size-12', start: 31, top: 70 },
] as const;

/** Hidden on phones, like the section. */
export const ContributorSkeleton: FC = () => (
  <div className="border-b max-md:hidden">
    <SkeletonGroup className="relative py-32">
      {CONTRIBUTOR_AVATARS.map(({ sizeClassName, start, top }) => (
        <Skeleton
          key={`${start}-${top}`}
          className={cn('absolute rounded-full', sizeClassName)}
          style={{ insetInlineStart: `${start}%`, top: `${top}%` }}
        />
      ))}
      <div className="mx-auto flex max-w-7xl p-5 md:px-8 lg:px-16">
        <div className="ms-auto flex min-h-40 w-1/2 flex-col justify-center gap-5 ps-6">
          <Skeleton className="h-9 w-3/5" />
          <SkeletonText lines={2} lineClassName="h-4" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-36 rounded-full" />
            <Skeleton className="h-8 w-36 rounded-full" />
          </div>
        </div>
      </div>
    </SkeletonGroup>
  </div>
);
