import type { AnalyticsReport } from '@intlayer/backend-contract/analytics';
import type { ExperimentGoal } from '@intlayer/backend-contract/experiment';
import { Accordion } from '@intlayer/design-system/accordion';
import { useGetAnalyticsReport } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Plus, Trash2 } from '@intlayer/design-system/icons';
import { Input, Radio } from '@intlayer/design-system/input';
import { Select } from '@intlayer/design-system/select';
import { type FC, useId, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  buildTrackedGoals,
  getTrackedGoalsRequest,
} from '#components/Dashboard/TrackedGoals/trackedGoalsUtils';
import { CopyableCode } from '#components/EmptyState/SetupSteps';
import {
  type ExperimentDraft,
  getGoalSnippet,
  NEW_EXPERIMENT_GOAL,
} from '../utils/experimentUtils';
import { WizardField } from './WizardField';

type GoalsStepProps = {
  draft: ExperimentDraft;
  onChange: (draft: ExperimentDraft) => void;
};

/** Goals measured after the exposure; one of them is primary. */
export const GoalsStep: FC<GoalsStepProps> = ({ draft, onChange }) => {
  const { wizard } = useIntlayer('experiments-dashboard');
  const { goals } = wizard;
  const trackedGoalListId = useId();
  // Goals the app already sends with track(), suggested as keys
  const { data: trackedGoalsReport } = useGetAnalyticsReport(
    getTrackedGoalsRequest(90)
  );
  const trackedReport = trackedGoalsReport?.data as AnalyticsReport | undefined;
  const trackedGoalKeys = useMemo(
    () =>
      trackedReport
        ? buildTrackedGoals(trackedReport).map(({ goal }) => goal)
        : [],
    [trackedReport]
  );

  const updateGoal = (index: number, patch: Partial<ExperimentGoal>) =>
    onChange({
      ...draft,
      goals: draft.goals.map((goal, goalIndex) =>
        goalIndex === index ? { ...goal, ...patch } : goal
      ),
    });

  const setPrimary = (index: number) =>
    onChange({
      ...draft,
      goals: draft.goals.map((goal, goalIndex) => ({
        ...goal,
        isPrimary: goalIndex === index,
      })),
    });

  const addGoal = () =>
    onChange({
      ...draft,
      goals: [
        ...draft.goals,
        { ...NEW_EXPERIMENT_GOAL, isPrimary: draft.goals.length === 0 },
      ],
    });

  const removeGoal = (index: number) => {
    const remaining = draft.goals.filter((_, goalIndex) => goalIndex !== index);

    onChange({
      ...draft,
      goals:
        remaining.length > 0 && !remaining.some((goal) => goal.isPrimary)
          ? remaining.map((goal, goalIndex) => ({
              ...goal,
              isPrimary: goalIndex === 0,
            }))
          : remaining,
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <datalist id={trackedGoalListId}>
        {trackedGoalKeys.map((goalKey) => (
          // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- a datalist option is labelled by its value
          <option key={goalKey} value={goalKey} />
        ))}
      </datalist>
      {draft.goals.map((goal, index) => (
        <Container
          // Goals have no stable id before they are saved
          // oxlint-disable-next-line react/no-array-index-key -- draft rows are edited in place
          key={index}
          roundedSize="2xl"
          border
          borderColor="neutral"
          padding="md"
          gap="md"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <WizardField label={goals.kind}>
              {(id) => (
                <Select
                  value={goal.kind}
                  onValueChange={(kind) =>
                    updateGoal(index, { kind: kind as ExperimentGoal['kind'] })
                  }
                >
                  <Select.Trigger id={id} className="w-full">
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="event">{goals.event}</Select.Item>
                    <Select.Item value="page">{goals.page}</Select.Item>
                  </Select.Content>
                </Select>
              )}
            </WizardField>
            {goal.kind === 'event' ? (
              <WizardField label={goals.key}>
                {(id) => (
                  <Input
                    id={id}
                    name={`goal-key-${index}`}
                    dir="ltr"
                    className="font-mono"
                    list={trackedGoalListId}
                    placeholder={goals.keyPlaceholder.value}
                    value={goal.key}
                    onChange={(event) =>
                      updateGoal(index, { key: event.target.value.trim() })
                    }
                  />
                )}
              </WizardField>
            ) : (
              <WizardField label={goals.urlPattern}>
                {(id) => (
                  <Input
                    id={id}
                    name={`goal-url-${index}`}
                    dir="ltr"
                    className="font-mono"
                    placeholder="/thank-you"
                    value={goal.urlPattern ?? ''}
                    onChange={(event) =>
                      updateGoal(index, {
                        urlPattern: event.target.value.trim(),
                        key: event.target.value.trim(),
                      })
                    }
                  />
                )}
              </WizardField>
            )}
            <WizardField label={goals.metric}>
              {(id) => (
                <Select
                  value={goal.metric}
                  onValueChange={(metric) =>
                    updateGoal(index, {
                      metric: metric as ExperimentGoal['metric'],
                    })
                  }
                >
                  <Select.Trigger id={id} className="w-full">
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="conversion">
                      {goals.conversion}
                    </Select.Item>
                    <Select.Item value="value">{goals.value}</Select.Item>
                  </Select.Content>
                </Select>
              )}
            </WizardField>
          </div>

          {draft.goals.length > 1 && (
            <div className="flex items-center justify-between gap-4">
              <Radio
                id={`goal-primary-${index}`}
                name="goal-primary"
                size="xs"
                labelClassName="w-auto"
                checked={goal.isPrimary}
                onChange={() => setPrimary(index)}
                label={goals.primary}
              />
              <Button
                variant="hoverable"
                color="text"
                className="hover:text-error"
                size="icon-sm"
                Icon={Trash2}
                label={goals.remove.value}
                onClick={() => removeGoal(index)}
              />
            </div>
          )}

          {goal.kind === 'event' && goal.key && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-neutral">{goals.snippet}</span>
              <CopyableCode code={getGoalSnippet(goal.key)} lang="typescript" />
            </div>
          )}
        </Container>
      ))}

      <Button
        variant="outline"
        color="text"
        Icon={Plus}
        label={goals.add.value}
        onClick={addGoal}
        className="w-fit"
      >
        {goals.add}
      </Button>

      <Accordion header={wizard.advanced} label={wizard.advanced.value}>
        <div className="grid gap-4 p-2 md:grid-cols-2">
          <WizardField
            label={goals.minimumEffect}
            hint={goals.minimumEffectHint}
          >
            {(id) => (
              <div className="flex items-center gap-2">
                <Input
                  id={id}
                  name="experiment-mde"
                  type="number"
                  min={0.1}
                  step={0.5}
                  value={draft.minimumDetectableEffectPercent}
                  onChange={(event) =>
                    onChange({
                      ...draft,
                      minimumDetectableEffectPercent: Number(
                        event.target.value
                      ),
                    })
                  }
                />
                <span>%</span>
              </div>
            )}
          </WizardField>
          <WizardField label={goals.maxDuration}>
            {(id) => (
              <Input
                id={id}
                name="experiment-max-duration"
                type="number"
                min={1}
                value={draft.maxDurationDays ?? ''}
                onChange={(event) =>
                  onChange({
                    ...draft,
                    maxDurationDays: event.target.value
                      ? Number(event.target.value)
                      : null,
                  })
                }
              />
            )}
          </WizardField>
        </div>
      </Accordion>
    </div>
  );
};
