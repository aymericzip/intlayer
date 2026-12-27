import type {
  FunnelAPI,
  FunnelInput,
  FunnelRange,
  FunnelReport,
  FunnelSegment,
  FunnelStep,
  FunnelTarget,
  FunnelTargetOption,
} from '@intlayer/backend-contract/analytics';
import { FUNNEL_NAME_MAX_LENGTH } from '@intlayer/backend-contract/analytics';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import {
  useAddFunnel,
  useDeleteFunnel,
  useGetFunnelReport,
  useGetFunnels,
  useGetFunnelTargets,
  useSession,
  useUpdateFunnel,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Plus, Save, Trash2, Undo2, X } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { Select } from '@intlayer/design-system/select';
import { InsightsSection, Stat } from '@intlayer/design-system/studio';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { getGoalSnippet } from '#components/Experiments/utils/experimentUtils';
import { Skeleton } from '#components/Skeleton';
import { AnalyticsEmptyState } from '../AnalyticsEmptyState';
import { FunnelBreakdown, FunnelSegmentLabel } from './FunnelBreakdown';
import { FunnelCanvas } from './FunnelCanvas';
import { FunnelChart } from './FunnelChart';
import { FunnelPalette } from './FunnelPalette';
import { applyDrop, getRate } from './funnelUtils';
import { useFunnelDrag } from './useFunnelDrag';

/** Selection of a funnel that is not saved yet. */
const NEW_FUNNEL_ID = 'new';

const FUNNEL_RANGES: FunnelRange[] = ['7d', '30d', '90d'];

/** Reading the graph, or changing the steps. */
type FunnelMode = 'results' | 'edit';

const EMPTY_FUNNEL: FunnelInput = { name: '', steps: [] };

const hasSameContent = (first: FunnelInput, second: FunnelInput): boolean =>
  first.name === second.name &&
  JSON.stringify(first.steps) === JSON.stringify(second.steps);

/**
 * Funnels section of the Analytics page. Results: graph of the visits lost at
 * each step, by language and country. Edit: steps built by drag and drop.
 */
export const Funnels: FC = () => {
  const content = useIntlayer('analytics-funnels');
  const goalsContent = useIntlayer('tracked-goals');
  const audienceContent = useIntlayer('dashboard-audience');
  const { locale } = useLocale();
  const { session } = useSession();
  const canWrite = session?.permissions?.includes('analytics:write') ?? false;

  const [range, setRange] = useState<FunnelRange>('30d');
  /** Chosen view; by default the results of a saved funnel. */
  const [chosenMode, setChosenMode] = useState<FunnelMode | undefined>();
  const [segment, setSegment] = useState<FunnelSegment | undefined>();
  const [selectedId, setSelectedId] = useState<string | undefined>();
  /** Unsaved changes per funnel, kept when another one is opened. */
  const [drafts, setDrafts] = useState<Record<string, FunnelInput>>({});
  const [choiceStepId, setChoiceStepId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: funnelsData, isLoading: isLoadingFunnels } = useGetFunnels();
  const { data: targetsData, isLoading: isLoadingTargets } =
    useGetFunnelTargets(range);
  const { mutateAsync: addFunnel, isPending: isAdding } = useAddFunnel();
  const { mutateAsync: updateFunnel, isPending: isUpdating } =
    useUpdateFunnel();
  const { mutate: deleteFunnel, isPending: isRemoving } = useDeleteFunnel();

  const funnels = (funnelsData?.data ?? []) as FunnelAPI[];
  const options = (targetsData?.data ?? []) as FunnelTargetOption[];
  const funnelId = selectedId ?? funnels[0]?.id ?? NEW_FUNNEL_ID;
  const savedFunnel = funnels.find(({ id }) => id === funnelId);
  const draft = drafts[funnelId] ?? savedFunnel ?? EMPTY_FUNNEL;
  const { steps } = draft;
  const mode = chosenMode ?? (savedFunnel ? 'results' : 'edit');
  const isEditing = mode === 'edit';
  const hasChanges = !hasSameContent(draft, savedFunnel ?? EMPTY_FUNNEL);

  const {
    data: reportData,
    isPlaceholderData,
    isLoading: isLoadingReport,
  } = useGetFunnelReport(
    { steps, range, ...(segment && { segment }) },
    isEditing ? { enabled: false } : undefined
  );
  // Without a step the query is off, and keeps the previous report
  const report =
    steps.length > 0 && !isEditing
      ? (reportData?.data as FunnelReport | undefined)
      : undefined;

  const editDraft = (change: Partial<FunnelInput>) =>
    setDrafts((current) => ({
      ...current,
      [funnelId]: { name: draft.name, steps, ...change },
    }));
  const discardDraft = (draftId: string) =>
    setDrafts(({ [draftId]: _discarded, ...others }) => others);
  const setSteps = (nextSteps: FunnelStep[]) => {
    editDraft({ steps: nextSteps });
    setChoiceStepId(null);
  };
  const selectFunnel = (nextId: string) => {
    setSelectedId(nextId);
    setChosenMode(undefined);
    setSegment(undefined);
    setChoiceStepId(null);
  };

  const drag = useFunnelDrag(steps, setSteps);

  const addTarget = (target: FunnelTarget) =>
    setSteps(
      applyDrop(
        steps,
        { kind: 'target', target },
        choiceStepId
          ? { kind: 'merge', stepId: choiceStepId }
          : { kind: 'insert', index: steps.length }
      )
    );

  const saveFunnel = async () => {
    const body = { name: draft.name.trim() || content.newFunnel.value, steps };

    // The mutations show their own error; the draft stays
    try {
      if (savedFunnel) {
        await updateFunnel({ funnelId, body });
        discardDraft(funnelId);
        setChosenMode('results');
        return;
      }

      const { data: createdFunnel } = await addFunnel(body);
      if (createdFunnel) setSelectedId(createdFunnel.id);
      discardDraft(NEW_FUNNEL_ID);
      setChosenMode('results');
    } catch {}
  };

  const removeFunnel = () =>
    deleteFunnel(funnelId, {
      onSuccess: () => {
        discardDraft(funnelId);
        setSelectedId(undefined);
        setChosenMode(undefined);
      },
      onSettled: () => setIsDeleting(false),
    });

  const rangeLabels: Record<FunnelRange, string> = {
    '7d': audienceContent.rangeLast7Days.value,
    '30d': audienceContent.rangeLast30Days.value,
    '90d': audienceContent.rangeLast90Days.value,
  };
  const rangeChoices: SwitchSelectorChoices<FunnelRange> = FUNNEL_RANGES.map(
    (option) => ({
      content: <span className="whitespace-nowrap">{rangeLabels[option]}</span>,
      value: option,
    })
  );

  const modeChoices: SwitchSelectorChoices<FunnelMode> = [
    { content: content.resultsMode, value: 'results' },
    { content: content.editMode, value: 'edit' },
  ];
  const selectMode = (nextMode: FunnelMode) => {
    setChosenMode(nextMode);
    setChoiceStepId(null);
  };

  const enteredVisits = report?.steps[0]?.visits ?? 0;
  const convertedVisits = report?.steps.at(-1)?.visits ?? 0;
  const conversionRate = getRate(convertedVisits, enteredVisits);
  const startDate =
    report?.dataSince &&
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
      new Date(report.dataSince)
    );

  if (isLoadingFunnels || (isLoadingTargets && funnels.length === 0)) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (funnels.length === 0 && options.length === 0) {
    return (
      <AnalyticsEmptyState
        glyph="layers"
        title={goalsContent.emptyTitle}
        description={goalsContent.emptyDescription}
        code={getGoalSnippet('signup')}
        lang="typescript"
      />
    );
  }

  return (
    <>
      <InsightsSection
        title={content.title}
        description={content.description}
        actions={
          <SwitchSelector
            choices={rangeChoices}
            value={range}
            onChange={setRange}
            shape="squircle"
            size="sm"
          />
        }
        className="gap-8"
      >
        <div className="flex flex-wrap items-center gap-2">
          {funnels.length > 0 && (
            <Select value={funnelId} onValueChange={selectFunnel}>
              <Select.Trigger
                aria-label={content.savedFunnels.value}
                className="w-52"
              >
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                {funnels.map(({ id, name }) => (
                  <Select.Item key={id} value={id}>
                    {name}
                  </Select.Item>
                ))}
                {funnelId === NEW_FUNNEL_ID && (
                  <Select.Item value={NEW_FUNNEL_ID}>
                    {content.newFunnel}
                  </Select.Item>
                )}
              </Select.Content>
            </Select>
          )}
          {funnelId !== NEW_FUNNEL_ID && (
            <Button
              label={content.newFunnel.value}
              Icon={Plus}
              variant="outline"
              color="text"
              size="sm"
              onClick={() => selectFunnel(NEW_FUNNEL_ID)}
            >
              {content.newFunnel}
            </Button>
          )}
          <div className="ms-auto">
            <SwitchSelector
              choices={modeChoices}
              value={mode}
              onChange={selectMode}
              shape="squircle"
              size="sm"
            />
          </div>
        </div>

        {canWrite && (isEditing || hasChanges) && (
          <div className="flex flex-wrap items-center gap-2">
            {isEditing ? (
              <div className="w-44">
                <Input
                  value={draft.name}
                  onChange={(event) => editDraft({ name: event.target.value })}
                  placeholder={content.nameLabel.value}
                  aria-label={content.nameLabel.value}
                  maxLength={FUNNEL_NAME_MAX_LENGTH}
                />
              </div>
            ) : (
              <p className="text-sm text-neutral">{content.unsavedChanges}</p>
            )}
            <div className="ms-auto flex items-center gap-2">
              {hasChanges && (
                <Button
                  label={content.discard.value}
                  title={content.discard.value}
                  Icon={Undo2}
                  variant="hoverable"
                  size="icon-md"
                  onClick={() => {
                    discardDraft(funnelId);
                    setChoiceStepId(null);
                  }}
                />
              )}
              {isEditing && savedFunnel && (
                <Button
                  label={content.delete.value}
                  title={content.delete.value}
                  Icon={Trash2}
                  variant="hoverable"
                  size="icon-md"
                  onClick={() => setIsDeleting(true)}
                />
              )}
              <Button
                label={content.save.value}
                Icon={Save}
                color="text"
                size="sm"
                disabled={!hasChanges || steps.length === 0}
                isLoading={isAdding || isUpdating}
                onClick={saveFunnel}
              >
                {content.save}
              </Button>
            </div>
          </div>
        )}

        {isEditing ? (
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <FunnelPalette
              options={options}
              isLoading={isLoadingTargets}
              hint={choiceStepId ? content.choiceHint : content.paletteHint}
              onAdd={addTarget}
              getDragProps={(target) =>
                drag.getDragProps({ kind: 'target', target })
              }
            />
            <FunnelCanvas
              steps={steps}
              drag={drag}
              choiceStepId={choiceStepId}
              onChoiceStepChange={setChoiceStepId}
              onChange={setSteps}
            />
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-8">
            {steps.length === 0 && (
              <p className="py-16 text-center text-sm text-neutral">
                {content.noStep}
              </p>
            )}
            {isLoadingReport && <Skeleton className="h-96 w-full" />}
            {report && enteredVisits > 0 && (
              <dl className="flex flex-wrap gap-y-6">
                <Stat
                  label={content.enteredLabel}
                  value={<AnimatedNumber value={enteredVisits} />}
                />
                <Stat
                  label={content.convertedLabel}
                  value={<AnimatedNumber value={convertedVisits} />}
                />
                <Stat
                  label={content.conversionLabel}
                  value={
                    conversionRate === null ? (
                      '—'
                    ) : (
                      <AnimatedNumber
                        value={conversionRate}
                        format={{ style: 'percent', maximumFractionDigits: 1 }}
                      />
                    )
                  }
                />
              </dl>
            )}
            {segment && (
              <Button
                label={content.clearSegment.value}
                title={content.clearSegment.value}
                IconRight={X}
                variant="outline"
                color="text"
                size="sm"
                className="self-start"
                onClick={() => setSegment(undefined)}
              >
                <FunnelSegmentLabel segment={segment} />
              </Button>
            )}
            {report && (
              <FunnelChart
                steps={steps}
                results={report.steps}
                isStale={isPlaceholderData}
                emptyMessage={
                  <>
                    <p className="font-medium text-text">{content.noVisit}</p>
                    <p>
                      {startDate
                        ? content.earlierNotCounted({ date: startDate })
                        : content.notRecorded}
                    </p>
                  </>
                }
              />
            )}
            {report && enteredVisits > 0 && (
              <div className="flex flex-col gap-1 text-xs text-neutral">
                {startDate && <p>{content.dataSince({ date: startDate })}</p>}
                {report.isTruncated && <p>{content.truncated}</p>}
              </div>
            )}
          </div>
        )}
      </InsightsSection>

      {report && report.steps.length > 1 && report.byLocale.length > 0 && (
        <FunnelBreakdown
          report={report}
          segment={segment}
          onSegmentChange={setSegment}
        />
      )}

      <ConfirmModal
        isOpen={isDeleting}
        onClose={() => setIsDeleting(false)}
        onConfirm={removeFunnel}
        title={content.deleteTitle}
        description={savedFunnel?.name}
        confirmLabel={content.delete.value}
        isDestructive
        isLoading={isRemoving}
      />
    </>
  );
};
