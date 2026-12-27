import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Website_Doc_MCP_Path } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { Link } from '~/components/Link/Link';
import { m, type MotionValue, useTransform } from '~/motion';
import { CONTENT_EXPOSURES } from '../sampleContent';
import { useChartCursor } from '../useChartCursor';
import { useDrawProgress } from '../useDrawProgress';
import { ChapterFigure, ChapterText } from './ChapterText';

const HIGHEST_EXPOSURE = Math.max(
  ...CONTENT_EXPOSURES.map(({ exposures }) => exposures)
);

/** The text to look at first: the least displayed one. */
const LEAST_DISPLAYED_INDEX = CONTENT_EXPOSURES.length - 1;

type ExposureColumnProps = {
  progress: MotionValue<number>;
  index: number;
  exposures: number;
  isRead: boolean;
};

const ExposureColumn: FC<ExposureColumnProps> = ({
  progress,
  index,
  exposures,
  isRead,
}) => {
  const start = (index / CONTENT_EXPOSURES.length) * 0.6;
  const scaleY = useTransform(progress, [start, start + 0.4], [0, 1]);

  return (
    <span className="flex h-full flex-1 items-end">
      <m.span
        className={cn(
          'block min-h-1 w-full origin-bottom rounded-t-sm transition-colors',
          isRead ? 'bg-text' : 'bg-text/25'
        )}
        style={{ height: `${(exposures / HIGHEST_EXPOSURE) * 100}%`, scaleY }}
      />
    </span>
  );
};

/** Displays of every text of a page, on a tinted band. */
export const ContentChapter: FC = () => {
  const { title, description, figureLabel, chartLabel, access, link } =
    useIntlayer('analytics-chapters').content;
  const formatNumber = useNumber();
  const chartRef = useRef<HTMLDivElement>(null);
  const progress = useDrawProgress(chartRef);
  const getTextName = (index: number): string => {
    const { dictionaryKey, keyPath } = CONTENT_EXPOSURES[index];
    return `${dictionaryKey}.${keyPath}`;
  };

  const { cursorIndex, cursorProps } = useChartCursor({
    pointCount: CONTENT_EXPOSURES.length,
    layout: 'bands',
    label: chartLabel.value,
    getValueText: (index) =>
      `${getTextName(index)}, ${formatNumber(CONTENT_EXPOSURES[index].exposures)} ${figureLabel.value}`,
  });
  const readIndex = cursorIndex ?? LEAST_DISPLAYED_INDEX;

  return (
    <section className="border-y border-text/10 bg-card pt-24 md:pt-36">
      <div className="flex flex-col gap-14 px-4 sm:px-6 md:px-12 lg:flex-row-reverse lg:items-end lg:justify-between">
        <div className="flex flex-col gap-6 lg:max-w-2xl">
          <ChapterText title={title} description={description} />
          <p className="text-base leading-relaxed opacity-70">
            {access}{' '}
            <Link
              to={`${Website_Doc_MCP_Path}#analytics-tools`}
              label={link.value}
              color="custom"
              className="underline underline-offset-4"
            >
              {link}
            </Link>
          </p>
        </div>
        <ChapterFigure
          label={
            <>
              <span className="block w-fit font-mono" dir="ltr">
                {getTextName(readIndex)}
              </span>
              {figureLabel}
            </>
          }
        >
          <AnimatedNumber value={CONTENT_EXPOSURES[readIndex].exposures} />
        </ChapterFigure>
      </div>
      <div
        ref={chartRef}
        dir="ltr"
        {...cursorProps}
        className="mt-14 flex h-64 cursor-pointer gap-0.5 px-4 outline-none focus-visible:ring-2 focus-visible:ring-text/40 focus-visible:ring-inset sm:gap-1 sm:px-6 md:h-96 md:px-12"
      >
        {CONTENT_EXPOSURES.map(({ exposures }, index) => (
          <ExposureColumn
            key={getTextName(index)}
            progress={progress}
            index={index}
            exposures={exposures}
            isRead={index === readIndex}
          />
        ))}
      </div>
    </section>
  );
};
