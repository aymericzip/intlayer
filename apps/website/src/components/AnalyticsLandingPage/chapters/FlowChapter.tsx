import { PAGE_FLOW_ENTRANCE } from '@intlayer/backend-contract/pageFlow';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { type FC, lazy, Suspense, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Skeleton, SkeletonGroup } from '~/components/Skeleton/Skeleton';
import { m, useTransform } from '~/motion';
import {
  getFlowOutcome,
  getSamplePageFlow,
  samplePageOptions,
} from '../samplePageFlow';
import { useDrawProgress } from '../useDrawProgress';
import { ChapterFigure, ChapterText } from './ChapterText';

const PageFlow = lazy(() =>
  import('@intlayer/design-system/page-flow').then((module) => ({
    default: module.PageFlow,
  }))
);

const SHARE_FORMAT = { style: 'percent', maximumFractionDigits: 0 } as const;

/** Heights of the pages, by column of the flow. */
const FLOW_COLUMNS = [
  ['h-72'],
  ['h-32', 'h-20', 'h-12'],
  ['h-24', 'h-16', 'h-10'],
] as const;

const PageFlowSkeleton: FC = () => (
  <SkeletonGroup className="grid h-118 grid-cols-3 content-center items-center gap-8 md:gap-24">
    {FLOW_COLUMNS.map((heights, columnIndex) => (
      // oxlint-disable-next-line react/no-array-index-key -- static placeholder
      <div key={columnIndex} className="flex flex-col gap-6">
        {heights.map((heightClassName) => (
          <Skeleton key={heightClassName} className={heightClassName} />
        ))}
      </div>
    ))}
  </SkeletonGroup>
);

/** Page flow of Studio, with the share of visitors who go on to sign up. */
export const FlowChapter: FC = () => {
  const { title, description, reachLabel, entranceLabel, endLabel } =
    useIntlayer('analytics-chapters').flow;
  const { locale } = useLocale();
  const chartRef = useRef<HTMLDivElement>(null);
  const progress = useDrawProgress(chartRef);
  const clipPath = useTransform(
    progress,
    (value) => `inset(0 ${(1 - value) * 100}% 0 0)`
  );
  const [startUrl, setStartUrl] = useState('/');
  const { targetUrl, share } = getFlowOutcome(startUrl);

  const label =
    targetUrl === null
      ? endLabel({ page: startUrl })
      : startUrl === PAGE_FLOW_ENTRANCE
        ? entranceLabel({ target: targetUrl })
        : reachLabel({ page: startUrl, target: targetUrl });

  return (
    <section className="border-t border-neutral py-24 md:py-36">
      <div className="flex flex-col items-center gap-10 px-4 sm:px-6 md:px-12">
        <ChapterText title={title} description={description} isCentered />
        <div aria-live="polite">
          <ChapterFigure label={label} className="items-center text-center">
            <AnimatedNumber
              value={targetUrl === null ? 1 : share}
              format={SHARE_FORMAT}
            />
          </ChapterFigure>
        </div>
      </div>
      <m.div
        ref={chartRef}
        className="mt-12 min-h-118 px-4 sm:px-6 md:px-12"
        style={{ clipPath }}
      >
        <Suspense fallback={<PageFlowSkeleton />}>
          <PageFlow
            flow={getSamplePageFlow(startUrl)}
            startUrl={startUrl}
            onStartUrlChange={setStartUrl}
            pageOptions={samplePageOptions}
            locale={locale}
          />
        </Suspense>
      </m.div>
    </section>
  );
};
