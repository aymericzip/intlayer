import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Check } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ArmName } from './ArmName';
import {
  type ArmResult,
  getConversionRate,
  getLift,
  getTotalResult,
  RESULT_LOCALES,
  RESULTS_BY_LOCALE,
  SAMPLE_ARMS,
} from './experimentSample';

/** Chance to win of each arm, once every result is in. */
const CHANCE_TO_WIN = { default: 0.001, black_friday: 0.999 } as const;

const RATE_FORMAT = {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
} as const;

const LIFT_FORMAT = {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 1,
} as const;

/** Cumulative conversion rates, in percent, along the experiment. */
const CHART_LINES = [
  {
    arm: 'default',
    className: 'stroke-text',
    rates: [4.0, 4.3, 4.1, 4.2, 4.1, 4.2, 4.2],
  },
  {
    arm: 'black_friday',
    className: 'stroke-blue-600 dark:stroke-blue-400',
    rates: [4.5, 4.8, 5.3, 5.0, 5.2, 5.1, 5.1],
  },
] as const;

const CHART_SIZE = { width: 600, height: 100 } as const;
const CHART_RANGE = { lowest: 3.5, highest: 6 } as const;

const getLinePoints = (rates: readonly number[]): string =>
  rates
    .map((rate, rateIndex) => {
      const x = (rateIndex / (rates.length - 1)) * CHART_SIZE.width;
      const y =
        ((CHART_RANGE.highest - rate) /
          (CHART_RANGE.highest - CHART_RANGE.lowest)) *
        CHART_SIZE.height;

      return `${x},${y}`;
    })
    .join(' ');

const RESULT_GRID =
  'grid grid-cols-[minmax(0,1.7fr)_repeat(3,minmax(0,1fr))] md:grid-cols-[minmax(0,1.7fr)_repeat(4,minmax(0,1fr))] items-center gap-3 px-3 md:px-4';
const LOCALE_GRID =
  'grid grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] items-center gap-3 px-3 md:px-4';

/** What is shown under the results. */
export type ResultDetail = 'chart' | 'languages' | 'promotion';

type ExperimentResultsProps = {
  /** Share of the visitors already counted, from 0 to 100. */
  progress: number;
  detail: ResultDetail;
  isPromoted: boolean;
  isMerged: boolean;
  onPromote: () => void;
  onMerge: () => void;
};

/** Results of the sample experiment, counted as visitors come. */
export const ExperimentResults: FC<ExperimentResultsProps> = ({
  progress,
  detail,
  isPromoted,
  isMerged,
  onPromote,
  onMerge,
}) => {
  const { locale } = useLocale();
  const {
    collecting,
    winnerFound,
    armColumn,
    exposedColumn,
    rateColumn,
    liftColumn,
    chanceColumn,
    languageColumn,
    chartTitle,
    promoteTitle,
    promoteDescription,
    promoteLabel,
    promotedLabel,
    permanentDescription,
    permanentLabel,
    mergedLabel,
  } = useIntlayer('experiment-studio');
  const isComplete = progress === 100;
  const numberFormat = new Intl.NumberFormat(locale);
  const percentFormat = new Intl.NumberFormat(locale, RATE_FORMAT);
  const getCountedResult = ({ exposed, conversions }: ArmResult) => ({
    exposed: Math.round((exposed * progress) / 100),
    conversions: Math.round((conversions * progress) / 100),
  });
  const control = getTotalResult('default');
  const languageNames = new Intl.DisplayNames([locale], { type: 'language' });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 md:gap-4">
      <span className="text-base font-medium md:text-lg">
        {isComplete ? winnerFound : collecting}
      </span>

      <Container
        roundedSize="lg"
        background="none"
        border
        className={cn(
          'shrink-0 overflow-hidden border-neutral/20',
          // Phones only have room for the detail of the step
          detail !== 'chart' && 'max-md:hidden'
        )}
      >
        <div
          className={cn(
            RESULT_GRID,
            'h-8 text-xs text-muted-foreground md:h-9'
          )}
        >
          <span>{armColumn}</span>
          <span className="max-md:hidden">{exposedColumn}</span>
          <span>{rateColumn}</span>
          <span>{liftColumn}</span>
          <span className="truncate">{chanceColumn}</span>
        </div>
        {SAMPLE_ARMS.map((arm) => {
          const total = getTotalResult(arm);
          const isWinner = isComplete && arm === 'black_friday';

          return (
            <div
              key={arm}
              className={cn(
                RESULT_GRID,
                'h-10 border-t border-neutral/20 text-xs tabular-nums transition-colors duration-500 md:h-11 md:text-sm',
                isWinner && 'bg-success/15'
              )}
            >
              <ArmName arm={arm} />
              <span className="max-md:hidden">
                {numberFormat.format(getCountedResult(total).exposed)}
              </span>
              <span>
                {percentFormat.format(
                  getConversionRate(getCountedResult(total))
                )}
              </span>
              <span className={cn(isWinner && 'font-medium')}>
                {isWinner ? (
                  <AnimatedNumber
                    value={getLift(total, control)}
                    format={LIFT_FORMAT}
                  />
                ) : (
                  '—'
                )}
              </span>
              <span>
                {isComplete ? (
                  <AnimatedNumber
                    value={CHANCE_TO_WIN[arm]}
                    format={RATE_FORMAT}
                  />
                ) : (
                  '—'
                )}
              </span>
            </div>
          );
        })}
      </Container>

      {detail === 'chart' && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 pb-4">
          <span className="text-xs text-muted-foreground">{chartTitle}</span>
          <div
            dir="ltr"
            className="min-h-0 flex-1 border-b border-neutral/20"
            style={{ clipPath: `inset(-4px ${100 - progress}% -4px 0)` }}
          >
            <svg
              viewBox={`0 0 ${CHART_SIZE.width} ${CHART_SIZE.height}`}
              preserveAspectRatio="none"
              className="size-full"
            >
              {CHART_LINES.map(({ arm, className, rates }) => (
                <polyline
                  key={arm}
                  points={getLinePoints(rates)}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className={className}
                />
              ))}
            </svg>
          </div>
        </div>
      )}

      {detail === 'languages' && (
        <Container
          roundedSize="lg"
          background="none"
          border
          className="animate-in fade-in slide-in-from-bottom-3 shrink-0 overflow-hidden border-neutral/20 duration-500 motion-reduce:animate-none"
        >
          <div
            className={cn(
              LOCALE_GRID,
              'h-8 text-xs text-muted-foreground md:h-9'
            )}
          >
            <span>{languageColumn}</span>
            {SAMPLE_ARMS.map((arm) => (
              <span key={arm} className="truncate font-mono">
                {arm}
              </span>
            ))}
            <span>{liftColumn}</span>
          </div>
          {RESULT_LOCALES.map((resultLocale) => {
            const results = RESULTS_BY_LOCALE[resultLocale];

            return (
              <div
                key={resultLocale}
                className={cn(
                  LOCALE_GRID,
                  'h-9 border-t border-neutral/20 text-xs tabular-nums md:h-11 md:text-sm'
                )}
              >
                <span className="truncate first-letter:uppercase">
                  {languageNames.of(resultLocale)}
                </span>
                {SAMPLE_ARMS.map((arm) => (
                  <span key={arm}>
                    <AnimatedNumber
                      value={getConversionRate(results[arm])}
                      format={RATE_FORMAT}
                    />
                  </span>
                ))}
                <span className="font-medium">
                  <AnimatedNumber
                    value={getLift(results.black_friday, results.default)}
                    format={LIFT_FORMAT}
                  />
                </span>
              </div>
            );
          })}
        </Container>
      )}

      {detail === 'promotion' && (
        <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 rounded-2xl border border-neutral/20 bg-card p-4 duration-500 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl motion-reduce:animate-none">
          <span className="font-medium">{promoteTitle}</span>
          <span className="flex items-center justify-between gap-4">
            <span className="text-xs text-muted-foreground md:text-sm">
              {promoteDescription}
            </span>
            <Button
              label={promoteLabel.value}
              color="text"
              size="md"
              className="shrink-0"
              onClick={onPromote}
              {...(isPromoted && { Icon: Check })}
            >
              {isPromoted ? promotedLabel : promoteLabel}
            </Button>
          </span>
          <span className="hidden items-center justify-between gap-4 border-t border-neutral/20 pt-3 md:flex">
            <span className="text-xs text-muted-foreground md:text-sm">
              {permanentDescription}
            </span>
            <Button
              label={permanentLabel.value}
              variant="outline"
              color="text"
              size="md"
              className="shrink-0"
              onClick={onMerge}
              {...(isMerged && { Icon: Check })}
            >
              {isMerged ? mergedLabel : permanentLabel}
            </Button>
          </span>
        </div>
      )}
    </div>
  );
};
