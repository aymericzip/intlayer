import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Website_ABTesting_Path } from '@intlayer/design-system/routes';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { m, useTransform } from '~/motion';
import { SITE_GOALS, type SiteGoal } from '../sampleAudience';
import {
  ARM_GOALS,
  ARM_VISITORS,
  GOAL_ARMS,
  type GoalArm,
  getGoalLift,
  getGoalRate,
  EXPERIMENT_DAY_COUNT,
  getGoalRateHistory,
} from '../sampleGoals';
import { useChartCursor } from '../useChartCursor';
import { useDrawProgress } from '../useDrawProgress';
import { ChapterFigure, ChapterText } from './ChapterText';

const CHART_SIZE = { width: 800, height: 360 } as const;

/** Same colors as the experiment page of Studio. */
const ARM_STYLES: Record<GoalArm, { stroke: string; fill: string }> = {
  default: { stroke: 'stroke-text', fill: 'bg-text' },
  short_copy: {
    stroke: 'stroke-blue-600 dark:stroke-blue-400',
    fill: 'bg-blue-600 dark:bg-blue-400',
  },
};

const RATE_FORMAT = {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
} as const;

const LIFT_FORMAT = {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 0,
} as const;

const TABLE_CELL = 'border-t border-text/10 py-3 text-start font-normal';

/** Rates of both versions of an experiment, goal by goal. */
export const GoalsChapter: FC = () => {
  const {
    title,
    description,
    figureLabel,
    goalLabel,
    chartLabel,
    version,
    visitors,
    reached,
    rate,
    day,
    link,
  } = useIntlayer('analytics-chapters').goals;
  const { locale } = useLocale();
  const chartRef = useRef<HTMLDivElement>(null);
  const progress = useDrawProgress(chartRef);
  const clipPath = useTransform(
    progress,
    (value) => `inset(-8px ${(1 - value) * 100}% -8px 0)`
  );
  const [goal, setGoal] = useState<SiteGoal>('signup');

  const percentFormat = new Intl.NumberFormat(locale, RATE_FORMAT);

  const histories = GOAL_ARMS.map((arm) => ({
    arm,
    rates: getGoalRateHistory(goal, arm),
  }));
  const allRates = histories.flatMap(({ rates }) => rates);
  const lowestRate = Math.min(...allRates) * 0.9;
  const highestRate = Math.max(...allRates) * 1.05;
  const getHeight = (value: number): number =>
    1 - (value - lowestRate) / (highestRate - lowestRate);
  const getPoints = (rates: readonly number[]): string =>
    rates
      .map(
        (value, index) =>
          `${(index / (rates.length - 1)) * CHART_SIZE.width},${getHeight(value) * CHART_SIZE.height}`
      )
      .join(' ');

  const { cursorIndex, resetCursor, cursorProps } = useChartCursor({
    pointCount: EXPERIMENT_DAY_COUNT,
    layout: 'edges',
    label: chartLabel.value,
    getValueText: (index) =>
      [
        day({ number: index + 1 }),
        ...histories.map(
          ({ arm, rates }) => `${arm} ${percentFormat.format(rates[index])}`
        ),
      ].join(', '),
  });
  const readIndex = cursorIndex ?? EXPERIMENT_DAY_COUNT - 1;
  const readRatio = readIndex / (EXPERIMENT_DAY_COUNT - 1);

  const goalChoices: SwitchSelectorChoices<SiteGoal> = SITE_GOALS.map(
    (option) => ({
      value: option,
      content: <span className="font-mono">{option}</span>,
    })
  );

  return (
    <section className="px-4 py-24 sm:px-6 md:px-12 md:py-36">
      <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="flex flex-col gap-10 lg:order-last lg:col-span-5">
          <ChapterText title={title} description={description} />
          <ChapterFigure label={figureLabel}>
            <AnimatedNumber value={getGoalLift(goal)} format={LIFT_FORMAT} />
          </ChapterFigure>
          <Link
            to={Website_ABTesting_Path}
            label={link.value}
            color="text"
            className="w-fit"
          >
            {link}
          </Link>
        </div>

        <div className="flex min-w-0 flex-col gap-8 lg:col-span-7">
          <SwitchSelector
            choices={goalChoices}
            value={goal}
            onChange={setGoal}
            size="sm"
            aria-label={goalLabel.value}
          />
          <figure ref={chartRef} dir="ltr">
            <div
              {...cursorProps}
              onPointerLeave={resetCursor}
              onBlur={resetCursor}
              className="relative h-64 cursor-crosshair border-b border-text/20 outline-none focus-visible:ring-2 focus-visible:ring-text/40 md:h-96"
            >
              <m.div className="absolute inset-0" style={{ clipPath }}>
                <svg
                  viewBox={`0 0 ${CHART_SIZE.width} ${CHART_SIZE.height}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="size-full overflow-visible"
                >
                  {histories.map(({ arm, rates }) => (
                    <polyline
                      key={arm}
                      points={getPoints(rates)}
                      fill="none"
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      className={cn(
                        '[vector-effect:non-scaling-stroke]',
                        ARM_STYLES[arm].stroke
                      )}
                    />
                  ))}
                </svg>
                {histories.map(({ arm, rates }) => (
                  <span
                    key={arm}
                    className="absolute rounded bg-background/85 px-1.5 text-sm font-medium text-foreground tabular-nums"
                    style={{
                      left: `${readRatio * 100}%`,
                      top: `${getHeight(rates[readIndex]) * 100}%`,
                      translate: `-${readRatio * 100}% -150%`,
                    }}
                  >
                    {percentFormat.format(rates[readIndex])}
                  </span>
                ))}
              </m.div>
              {cursorIndex !== null && (
                <span
                  className="absolute inset-y-0 w-px bg-text/30"
                  style={{ left: `${readRatio * 100}%` }}
                />
              )}
              {cursorIndex !== null &&
                histories.map(({ arm, rates }) => (
                  <span
                    key={arm}
                    className={cn(
                      'absolute size-3 -translate-1/2 rounded-full border-2 border-background',
                      ARM_STYLES[arm].fill
                    )}
                    style={{
                      left: `${readRatio * 100}%`,
                      top: `${getHeight(rates[readIndex]) * 100}%`,
                    }}
                  />
                ))}
            </div>
            <figcaption className="flex justify-between pt-2 text-xs text-muted-foreground">
              <span>{day({ number: 1 })}</span>
              {cursorIndex !== null && (
                <span className="font-medium text-foreground">
                  {day({ number: cursorIndex + 1 })}
                </span>
              )}
              <span>{day({ number: EXPERIMENT_DAY_COUNT })}</span>
            </figcaption>
          </figure>

          <table className="w-full border-separate border-spacing-0 text-sm md:text-base">
            <thead>
              <tr className="text-sm text-muted-foreground">
                {[version, visitors, reached, rate].map((column) => (
                  <th
                    key={column.value}
                    scope="col"
                    className="pb-3 text-start font-normal"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {GOAL_ARMS.map((arm) => (
                <tr key={arm}>
                  <th scope="row" className={TABLE_CELL}>
                    <span className="flex items-center gap-2 font-mono text-sm">
                      <span
                        className={cn(
                          'h-0.5 w-4 shrink-0 rounded-full',
                          ARM_STYLES[arm].fill
                        )}
                      />
                      {arm}
                    </span>
                  </th>
                  <td className={TABLE_CELL}>
                    <AnimatedNumber value={ARM_VISITORS[arm]} />
                  </td>
                  <td className={TABLE_CELL}>
                    <AnimatedNumber value={ARM_GOALS[goal][arm]} />
                  </td>
                  <td className={cn(TABLE_CELL, 'font-medium')}>
                    <AnimatedNumber
                      value={getGoalRate(goal, arm)}
                      format={RATE_FORMAT}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
