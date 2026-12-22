import type { AnalyticsReport } from '@intlayer/backend-contract/analytics';
import {
  useGetAnalyticsReport,
  useGetExperiments,
} from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import { getAppExperimentRoute } from '@intlayer/design-system/routes';
import { Select } from '@intlayer/design-system/select';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { Tag } from '@intlayer/design-system/tag';
import { Activity, FlaskConical } from 'lucide-react';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { getGoalSnippet } from '#components/Experiments/utils/experimentUtils';
import { Link } from '#components/Link/Link';
import { Skeleton } from '#components/Skeleton';
import { AnalyticsEmptyState } from '../AnalyticsEmptyState';
import {
  buildGoalExperiments,
  buildTrackedGoals,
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

/** Experiments that counted the selected goal, with their arms. */
const GoalExperiments: FC<{ goal: string; range: TrackedGoalRange }> = ({
  goal,
  range,
}) => {
  const content = useIntlayer('tracked-goals');
  const { locale } = useLocale();
  const { data, isLoading } = useGetAnalyticsReport(
    getGoalExperimentsRequest(goal, range)
  );
  const report = data?.data as AnalyticsReport | undefined;
  const experiments = useMemo(
    () => (report ? buildGoalExperiments(report) : []),
    [report]
  );
  // Experiments declared only in the configuration have no page in the CMS
  const { data: experimentsData } = useGetExperiments();
  const experimentNames = new Map(
    (experimentsData?.data ?? []).map(({ key, name }) => [key, name])
  );
  const numberFormatter = new Intl.NumberFormat(locale);

  return (
    <div className="flex flex-col gap-2">
      <h4 className="flex items-center gap-1.5 text-sm font-medium text-text">
        <FlaskConical className="size-3.5" />
        {content.experimentsTitle}
      </h4>
      {isLoading && <Skeleton className="h-10 w-full" />}
      {!isLoading && experiments.length === 0 && (
        <span className="text-sm text-neutral">{content.noExperiment}</span>
      )}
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
                  {variant} · {numberFormatter.format(variantConversions)}
                </Tag>
              ))}
              <span className="text-xs text-neutral">
                {numberFormatter.format(conversions)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/**
 * Signals section of the Analytics page: the goals the app sends with
 * `track()`, per day, and the experiments that counted the selected one.
 */
export const TrackedGoals: FC = () => {
  const content = useIntlayer('tracked-goals');
  const audienceContent = useIntlayer('dashboard-audience');
  const { locale } = useLocale();
  const [range, setRange] = useState<TrackedGoalRange>(30);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const { data, isLoading } = useGetAnalyticsReport(
    getTrackedGoalsRequest(range)
  );
  const report = data?.data as AnalyticsReport | undefined;
  const goals = useMemo(
    () => (report ? buildTrackedGoals(report) : []),
    [report]
  );
  const goal = goals.find((item) => item.goal === selectedGoal) ?? goals[0];
  const numberFormatter = new Intl.NumberFormat(locale);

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
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 className="text-base font-medium text-text">{content.title}</h2>
          <p className="text-xs text-neutral">{content.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {goals.length > 0 && goal && (
            <Select value={goal.goal} onValueChange={setSelectedGoal}>
              <Select.Trigger
                aria-label={content.goalLabel.value}
                className="w-48 font-mono"
              >
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                {goals.map((item) => (
                  <Select.Item key={item.goal} value={item.goal}>
                    {item.goal}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select>
          )}
          <SwitchSelector
            choices={rangeChoices}
            value={range}
            onChange={setRange}
            color="text"
            size="sm"
          />
        </div>
      </div>

      {isLoading && <Skeleton className="h-40 w-full" />}

      {!isLoading && !goal && (
        <AnalyticsEmptyState
          Icon={Activity}
          title={content.emptyTitle}
          description={content.emptyDescription}
          code={getGoalSnippet('signup')}
          lang="typescript"
        />
      )}

      {!isLoading && goal && (
        <Container
          className="grid gap-6 p-5 lg:grid-cols-[2fr_1fr]"
          roundedSize="2xl"
          transparency="none"
          border
          borderColor="neutral"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-8">
              <div className="flex flex-col">
                <span className="text-xs text-neutral">
                  {content.conversionsLabel}
                </span>
                <span className="text-2xl font-semibold text-text">
                  {numberFormatter.format(goal.conversions)}
                </span>
              </div>
              {goal.value > 0 && (
                <div className="flex flex-col">
                  <span className="text-xs text-neutral">
                    {content.valueLabel}
                  </span>
                  <span className="text-2xl font-semibold text-text">
                    {numberFormatter.format(goal.value)}
                  </span>
                </div>
              )}
            </div>
            <GoalBars
              goal={goal}
              label={content.chartLabel.value}
              locale={locale}
            />
          </div>
          <GoalExperiments goal={goal.goal} range={range} />
        </Container>
      )}
    </div>
  );
};
