import type { ExperimentAPI } from '@intlayer/backend-contract/experiment';
import { useUpdateExperiment } from '@intlayer/design-system/api';
import { Input } from '@intlayer/design-system/input';
import { Label } from '@intlayer/design-system/label';
import {
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  DataTableStaticRow,
  DATA_TABLE_CLASS_NAMES,
} from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useId, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { CopyableId } from '#components/Database/CopyableId';
import { PermissionButton } from '#components/Database/PermissionButton';
import { CopyableCode } from '#components/EmptyState/SetupSteps';
import { ArmLabel } from './ArmLabel';
import { DetailList, type DetailListItem } from './DetailList';
import { ExperimentCard } from './ExperimentCard';
import { ExperimentDangerZone } from './ExperimentDangerZone';
import { getArmColors } from './utils/armColors';
import {
  formatArmValue,
  getArmShares,
  getGoalSnippet,
  isExperimentFrozen,
} from './utils/experimentUtils';

const AUDIENCE_KEYS = [
  'locales',
  'countries',
  'urlPatterns',
  'devices',
] as const;

type ExperimentProps = { experiment: ExperimentAPI };

/**
 * Split of the visitors. Weights and a higher allocation stay editable while
 * the experiment runs; the arms never change.
 */
const ArmsCard: FC<ExperimentProps> = ({ experiment }) => {
  const { setup, wizard } = useIntlayer('experiments-dashboard');
  const updateExperiment = useUpdateExperiment();
  const allocationId = useId();
  const savedAllocationPercent = Math.round(experiment.allocation * 100);
  const [weights, setWeights] = useState(() =>
    experiment.arms.map((arm) => arm.weight)
  );
  const [allocationPercent, setAllocationPercent] = useState(
    savedAllocationPercent
  );

  const isFrozen = isExperimentFrozen(experiment.status);
  const canEdit =
    experiment.status !== 'completed' && experiment.status !== 'archived';
  const minimumAllocation = isFrozen ? savedAllocationPercent : 1;
  const colors = getArmColors(experiment.arms);
  const shares = getArmShares(weights.map((weight) => ({ weight })));
  const isDirty =
    allocationPercent !== savedAllocationPercent ||
    weights.some((weight, index) => weight !== experiment.arms[index]?.weight);
  const isValid =
    weights.every((weight) => weight > 0) &&
    allocationPercent >= minimumAllocation &&
    allocationPercent <= 100;

  const save = () =>
    updateExperiment.mutate({
      experimentKey: experiment.key,
      arms: experiment.arms.map((arm, index) => ({
        ...arm,
        weight: weights[index] ?? arm.weight,
      })),
      allocation: allocationPercent / 100,
    });

  return (
    <ExperimentCard
      title={wizard.steps.arms}
      description={isFrozen ? setup.frozen : undefined}
    >
      <DataTableContainer>
        <thead>
          <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
            <DataTableHeaderCell scope="col" className="ps-0">
              {wizard.arms.value}
            </DataTableHeaderCell>
            <DataTableHeaderCell scope="col">
              {wizard.arms.weight}
            </DataTableHeaderCell>
            <DataTableHeaderCell scope="col" className="w-1/2 pe-0">
              {wizard.arms.share}
            </DataTableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {experiment.arms.map((arm, index) => {
            const share = shares[index] ?? 0;

            return (
              <DataTableStaticRow
                key={formatArmValue(arm.value)}
                className="hover:bg-transparent"
              >
                <DataTableCell className="ps-0 font-medium text-text">
                  <ArmLabel arm={arm} color={colors[index]} />
                </DataTableCell>
                <DataTableCell>
                  {canEdit ? (
                    <div className="w-20">
                      <Input
                        name={`setup-weight-${index}`}
                        type="number"
                        min={0.1}
                        step={0.1}
                        aria-label={`${wizard.arms.weight.value} ${formatArmValue(arm.value)}`}
                        value={weights[index] ?? arm.weight}
                        onChange={(event) =>
                          setWeights(
                            weights.map((weight, weightIndex) =>
                              weightIndex === index
                                ? Number(event.target.value)
                                : weight
                            )
                          )
                        }
                      />
                    </div>
                  ) : (
                    <span className="tabular-nums">{arm.weight}</span>
                  )}
                </DataTableCell>
                <DataTableCell className="pe-0">
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-neutral/15"
                    >
                      <span
                        className={cn(
                          'block h-full rounded-full transition-[width]',
                          colors[index].dot
                        )}
                        style={{ width: `${share}%` }}
                      />
                    </span>
                    <span className="w-10 text-end tabular-nums">
                      {Math.round(share)} %
                    </span>
                  </span>
                </DataTableCell>
              </DataTableStaticRow>
            );
          })}
        </tbody>
      </DataTableContainer>

      <div className="flex items-center justify-between gap-6 border-t border-neutral/15 pt-5 text-sm">
        <div className="flex flex-col gap-1">
          <Label htmlFor={allocationId}>{wizard.audience.allocation}</Label>
          <p className="max-w-lg text-neutral">
            {wizard.audience.allocationHint}
          </p>
        </div>
        {canEdit ? (
          <div className="flex items-center gap-2">
            <div className="w-20">
              <Input
                id={allocationId}
                name="setup-allocation"
                type="number"
                min={minimumAllocation}
                max={100}
                value={allocationPercent}
                onChange={(event) =>
                  setAllocationPercent(Number(event.target.value))
                }
              />
            </div>
            <span className="text-neutral">%</span>
          </div>
        ) : (
          <span className="whitespace-nowrap tabular-nums">
            {savedAllocationPercent} %
          </span>
        )}
      </div>

      {canEdit && (
        <div className="flex justify-end">
          <PermissionButton
            permission="experiment:write"
            color="text"
            label={setup.save.value}
            disabled={!isDirty || !isValid}
            isLoading={updateExperiment.isPending}
            onClick={save}
          >
            {setup.save}
          </PermissionButton>
        </div>
      )}
    </ExperimentCard>
  );
};

/** Actions measured, and the code that reports those sent by the app. */
const GoalsCard: FC<ExperimentProps> = ({ experiment }) => {
  const { setup, wizard } = useIntlayer('experiments-dashboard');
  const eventGoalKeys = experiment.goals
    .filter((goal) => goal.kind === 'event')
    .map((goal) => goal.key);

  return (
    <ExperimentCard title={setup.goals}>
      <ul className="divide-y divide-neutral/15 text-sm">
        {experiment.goals.map((goal) => (
          <li
            key={goal.key}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 first:pt-0 last:pb-0"
          >
            <span className="flex items-center gap-2">
              <code dir="ltr">{goal.key}</code>
              {goal.isPrimary && (
                <Tag color="neutral" size="xs">
                  {wizard.goals.primary}
                </Tag>
              )}
            </span>
            <span className="text-neutral">
              {wizard.goals[goal.kind]} · {wizard.goals[goal.metric]}
            </span>
          </li>
        ))}
      </ul>
      {eventGoalKeys.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-neutral">{wizard.goals.snippet}</p>
          <CopyableCode
            code={getGoalSnippet(...eventGoalKeys)}
            lang="typescript"
          />
        </div>
      )}
    </ExperimentCard>
  );
};

/** Hypothesis, audience and dates, read only. */
const ConfigurationCard: FC<ExperimentProps> = ({ experiment }) => {
  const { locale } = useLocale();
  const { setup, wizard } = useIntlayer('experiments-dashboard');
  const { audience, startedAt, completedAt } = experiment;
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const criteria = AUDIENCE_KEYS.filter((key) => audience?.[key]?.length);

  const renderDate = (date: string | undefined) =>
    date ? (
      <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
    ) : (
      <span className="text-neutral">{setup.notYet}</span>
    );

  const items: DetailListItem[] = [
    {
      id: 'hypothesis',
      label: setup.hypothesis,
      value: experiment.hypothesis ?? (
        <span className="text-neutral">{setup.noHypothesis}</span>
      ),
    },
    {
      id: 'key',
      label: wizard.key,
      value: (
        <CopyableId
          id={experiment.key}
          display={experiment.key}
          className="w-fit font-mono text-text"
        />
      ),
    },
    ...(criteria.length === 0
      ? [{ id: 'audience', label: setup.audience, value: setup.everyone }]
      : criteria.map((key) => ({
          id: key,
          label: wizard.audience[key],
          value: <bdi dir="ltr">{audience?.[key]?.join(', ')}</bdi>,
        }))),
    { id: 'started', label: setup.startedAt, value: renderDate(startedAt) },
    { id: 'stopped', label: setup.completedAt, value: renderDate(completedAt) },
  ];

  return (
    <ExperimentCard title={setup.summary}>
      <DetailList items={items} />
    </ExperimentCard>
  );
};

/** Configuration of an experiment: split, details and goals. */
export const ExperimentSetupView: FC<ExperimentProps> = ({ experiment }) => (
  <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pb-10 md:px-10">
    <ArmsCard experiment={experiment} />
    <ConfigurationCard experiment={experiment} />
    <GoalsCard experiment={experiment} />
    <ExperimentDangerZone experiment={experiment} />
  </div>
);
