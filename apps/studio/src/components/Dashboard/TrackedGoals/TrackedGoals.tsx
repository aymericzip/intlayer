import type { AnalyticsReport } from '@intlayer/backend-contract/analytics';
import {
  useGetAnalyticsReport,
  useGetExperiments,
} from '@intlayer/design-system/api';
import { FlaskConical } from '@intlayer/design-system/icons';
import { getAppExperimentRoute } from '@intlayer/design-system/routes';
import { Stat } from '@intlayer/design-system/studio';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { Tag } from '@intlayer/design-system/tag';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { getGoalSnippet } from '#components/Experiments/utils/experimentUtils';
import { Link } from '#components/Link/Link';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { Skeleton } from '#components/Skeleton';
import { AnalyticsEmptyState } from '../AnalyticsEmptyState';
import { useVisitorFilter } from '../VisitorFilter/useVisitorFilter';
import { VisitorFilterMenu } from '../VisitorFilter/VisitorFilterMenu';
import {
  buildGoalExperiments,
  buildTrackedGoals,
  type GoalExperiment,
  getGoalExperimentsRequest,
  getTrackedGoalsRequest,
  TRACKED_GOAL_RANGES,
  type TrackedGoal,
  type TrackedGoalRange,
} from './trackedGoalsUtils';

/** Bars of the goal per day, scaled to the busiest day. */
const GoalBars: FC<{ goal: TrackedGoal; label: string; locale: string }> = ({
  goal,
  label,
  locale,
}) => {
  const peak = Math.max(
    1,
    ...goal.series.map(({ conversions }) => conversions)
  );
  const dayFormatter = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

  return (
    <figure className="flex h-32 items-end gap-px" dir="ltr">
      <figcaption className="sr-only">{label}</figcaption>
      {goal.series.map(({ day, conversions }) => (
        <div
          key={day}
          title={`${dayFormatter.format(new Date(`${day}T00:00:00Z`))}: ${conversions}`}
          className="flex-1 rounded-t-sm bg-text/70 transition-[height] hover:bg-text"
          style={{
            height:
              conversions === 0 ? '2px' : `${(conversions / peak) * 100}%`,
          }}
        />
      ))}
    </figure>
  );
};

type GoalExperimentsProps = {
  experiments: GoalExperiment[];
  /** Name of the experiments that have a page, by key. */
  experimentNames: Map<string, string>;
};

/** Experiments that counted a goal, with their arms. */
const GoalExperiments: FC<GoalExperimentsProps> = ({
  experiments,
  experimentNames,
}) => {
  const content = useIntlayer('tracked-goals');
  const formatNumber = useNumber();

  return (
    <div className="flex flex-col gap-2">
      <h4 className="flex items-center gap-1.5 text-sm font-medium text-text">
        <FlaskConical className="size-3.5" />
        {content.experimentsTitle}
      </h4>
      <ul className="flex flex-col gap-2">
        {experiments.map(({ experimentKey, conversions, variants }) => (
          <li
            key={experimentKey}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            {experimentNames.has(experimentKey) ? (
              <Link
                to={getAppExperimentRoute(experimentKey)}
                label={experimentNames.get(experimentKey) ?? experimentKey}
                color="text"
                className="text-sm"
              >
                {experimentNames.get(experimentKey)}
              </Link>
            ) : (
              <span className="font-mono text-sm text-text">
                {experimentKey}
              </span>
            )}
            <span className="flex flex-wrap items-center gap-1.5">
              {variants.map(({ variant, conversions: variantConversions }) => (
                <Tag key={variant} size="xs" color="neutral">
                  {variant} · {formatNumber(variantConversions)}
                </Tag>
              ))}
              <span className="text-xs text-neutral">
                {formatNumber(conversions)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

type GoalPanelProps = GoalExperimentsProps & { goal: TrackedGoal };

/** One signal: its totals, its graph, and the experiments that counted it. */
const GoalPanel: FC<GoalPanelProps> = ({
  goal,
  experiments,
  experimentNames,
}) => {
  const content = useIntlayer('tracked-goals');
  const { locale } = useLocale();
  const formatNumber = useNumber();

  return (
    <li className="flex min-w-0 flex-col gap-6">
      <h3 className="truncate font-mono text-base font-medium text-text">
        <bdi dir="ltr">{goal.goal}</bdi>
      </h3>
      <dl className="flex flex-wrap gap-y-6">
        <Stat
          label={content.conversionsLabel}
          value={formatNumber(goal.conversions)}
        />
        {goal.value > 0 && (
          <Stat label={content.valueLabel} value={formatNumber(goal.value)} />
        )}
      </dl>
      <GoalBars
        goal={goal}
        label={`${content.chartLabel.value}: ${goal.goal}`}
        locale={locale}
      />
      {experiments.length > 0 && (
        <GoalExperiments
          experiments={experiments}
          experimentNames={experimentNames}
        />
      )}
    </li>
  );
};

/**
 * Signals section of the Analytics page: a graph for each goal the app sends
 * with `track()`, most frequent first.
 */
export const TrackedGoals: FC = () => {
  const content = useIntlayer('tracked-goals');
  const audienceContent = useIntlayer('dashboard-audience');
  const filterContent = useIntlayer('visitor-filter');
  const [range, setRange] = useState<TrackedGoalRange>(30);
  const [visitors, setVisitors] = useVisitorFilter();
  const { data, isLoading } = useGetAnalyticsReport(
    getTrackedGoalsRequest(range, visitors)
  );
  const report = data?.data as AnalyticsReport | undefined;
  const goals = useMemo(
    () => (report ? buildTrackedGoals(report) : []),
    [report]
  );
  const { data: experimentsReportData } = useGetAnalyticsReport(
    getGoalExperimentsRequest(range, visitors)
  );
  const experimentsReport = experimentsReportData?.data as
    | AnalyticsReport
    | undefined;
  const experimentsByGoal = useMemo(
    () =>
      experimentsReport ? buildGoalExperiments(experimentsReport) : undefined,
    [experimentsReport]
  );
  // Experiments declared only in the configuration have no page in the CMS
  const { data: experimentsData } = useGetExperiments();
  const experimentNames = new Map(
    (experimentsData?.data ?? []).map(({ key, name }) => [key, name])
  );

  const rangeLabels: Record<TrackedGoalRange, string> = {
    7: audienceContent.rangeLast7Days.value,
    30: audienceContent.rangeLast30Days.value,
    90: audienceContent.rangeLast90Days.value,
  };
  const rangeChoices: SwitchSelectorChoices<TrackedGoalRange> =
    TRACKED_GOAL_RANGES.map((option) => ({
      content: <span className="whitespace-nowrap">{rangeLabels[option]}</span>,
      value: option,
    }));

  return (
    <section
      aria-label={content.title.value}
      className="flex min-w-0 flex-1 flex-col gap-10"
    >
      <ListToolbar
        hasSideMargins={false}
        actions={
          <SwitchSelector
            choices={rangeChoices}
            value={range}
            onChange={setRange}
            shape="squircle"
            size="sm"
          />
        }
        tools={
          <VisitorFilterMenu filter={visitors} onFilterChange={setVisitors} />
        }
      />

      {isLoading && <Skeleton className="h-40 w-full" />}

      {!isLoading && goals.length === 0 && visitors && (
        <p className="py-10 text-center text-sm text-neutral">
          {filterContent.noVisitor}
        </p>
      )}

      {!isLoading && goals.length === 0 && !visitors && (
        <AnalyticsEmptyState
          glyph="pulse"
          title={content.emptyTitle}
          description={content.emptyDescription}
          code={getGoalSnippet('signup')}
          lang="typescript"
        />
      )}

      {!isLoading && goals.length > 0 && (
        <ul className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          {goals.map((goal) => (
            <GoalPanel
              key={goal.goal}
              goal={goal}
              experiments={experimentsByGoal?.get(goal.goal) ?? []}
              experimentNames={experimentNames}
            />
          ))}
        </ul>
      )}
    </section>
  );
};
