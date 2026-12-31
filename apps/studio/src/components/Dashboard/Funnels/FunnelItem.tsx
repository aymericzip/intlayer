import type {
  VisitorFilter,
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
import {
  useAddFunnel,
  useDeleteFunnel,
  useGetFunnelReport,
  useSession,
  useUpdateFunnel,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { useHasBecomeVisible } from '@intlayer/design-system/hooks';
import {
  GripVertical,
  Maximize2,
  Minimize2,
  Save,
  Trash2,
  Undo2,
  X,
} from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import {
  INSIGHTS_SECTION_CLASS_NAME,
  Stat,
} from '@intlayer/design-system/studio';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { Skeleton } from '#components/Skeleton';
import { FunnelBreakdown, FunnelSegmentLabel } from './FunnelBreakdown';
import { FunnelCanvas } from './FunnelCanvas';
import { FunnelChart } from './FunnelChart';
import { FunnelPalette } from './FunnelPalette';
import { applyDrop, getDefaultFunnelName, getRate } from './funnelUtils';
import { useFunnelDrag } from './useFunnelDrag';
import type { GridHandleProps, GridItemProps } from './useGridReorder';

/** Card of the grid, over the others while it is dragged. */
const CARD_CLASS_NAME =
  'flex min-w-0 flex-col gap-6 rounded-2xl border border-neutral/20 bg-background p-5 data-dragging:z-10 data-dragging:shadow-lg';

/** Reading the graph, or changing the steps. */
type FunnelMode = 'results' | 'edit';

const EMPTY_FUNNEL: FunnelInput = { name: '', steps: [] };

const hasSameContent = (first: FunnelInput, second: FunnelInput): boolean =>
  first.name === second.name &&
  JSON.stringify(first.steps) === JSON.stringify(second.steps);

type FunnelItemProps = {
  /** Undefined for a funnel that is not saved yet. */
  savedFunnel?: FunnelAPI;
  range: FunnelRange;
  /** Visitors to keep, everyone but the team by default. */
  visitors?: VisitorFilter;
  /** Pages and signals a step can use. */
  options: FunnelTargetOption[];
  isLoadingOptions: boolean;
  /** Whether the comparison of the languages starts unfolded. */
  isBreakdownOpen: boolean;
  /** Closes a new funnel, once saved or given up. */
  onClose?: () => void;
  /** Whether it is a card of the grid, folded to its graph. */
  isCard?: boolean;
  /** Left out by the search or filters: hidden, to keep its unsaved changes. */
  isHidden?: boolean;
  /** Props of the element placed in the grid. */
  itemProps?: GridItemProps;
  /** Props of the button that moves the card. */
  handleProps?: GridHandleProps;
};

/**
 * One funnel of the Analytics page. Results: graph of the visits lost at each
 * step, by language and country. Edit: steps built by drag and drop.
 */
export const FunnelItem: FC<FunnelItemProps> = ({
  savedFunnel,
  range,
  visitors,
  options,
  isLoadingOptions,
  isBreakdownOpen,
  onClose,
  isCard = false,
  isHidden = false,
  itemProps,
  handleProps,
}) => {
  const content = useIntlayer('analytics-funnels');
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const { session } = useSession();
  const canWrite = session?.permissions?.includes('analytics:write') ?? false;

  const [mode, setMode] = useState<FunnelMode>(
    savedFunnel ? 'results' : 'edit'
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const [segment, setSegment] = useState<FunnelSegment | undefined>();
  /** Unsaved changes. */
  const [changedFunnel, setChangedFunnel] = useState<FunnelInput | undefined>();
  const [choiceStepId, setChoiceStepId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { elementRef, hasBecomeVisible } = useHasBecomeVisible<HTMLElement>();

  const { mutateAsync: addFunnel, isPending: isAdding } = useAddFunnel();
  const { mutateAsync: updateFunnel, isPending: isUpdating } =
    useUpdateFunnel();
  const { mutate: deleteFunnel, isPending: isRemoving } = useDeleteFunnel();

  const draft = changedFunnel ?? savedFunnel ?? EMPTY_FUNNEL;
  const { steps } = draft;
  const defaultName = getDefaultFunnelName(steps) || content.newFunnel.value;
  const isEditing = mode === 'edit';
  const isCompact = isCard && !isExpanded;
  const isNameEditable = canWrite && isEditing;
  const hasChanges = !hasSameContent(draft, savedFunnel ?? EMPTY_FUNNEL);
  const isReportNeeded = !isEditing && hasBecomeVisible;

  const { data: reportData, isPlaceholderData } = useGetFunnelReport(
    {
      steps,
      range,
      ...(segment && { segment }),
      ...(visitors && { visitors }),
    },
    // Every funnel is on the page: each report waits for its funnel to show
    isReportNeeded ? undefined : { enabled: false }
  );
  // Without a step the query is off, and keeps the previous report
  const report =
    steps.length > 0 && !isEditing
      ? (reportData?.data as FunnelReport | undefined)
      : undefined;

  const editDraft = (change: Partial<FunnelInput>) =>
    setChangedFunnel({ name: draft.name, steps, ...change });
  const setSteps = (nextSteps: FunnelStep[]) => {
    editDraft({ steps: nextSteps });
    setChoiceStepId(null);
  };
  const selectMode = (nextMode: FunnelMode) => {
    setMode(nextMode);
    setChoiceStepId(null);
  };
  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
    // The steps need the full width to be edited
    if (isExpanded) selectMode('results');
  };
  const discardChanges = () => {
    setChangedFunnel(undefined);
    setChoiceStepId(null);
    onClose?.();
  };

  const { sortableRef, getTargetProps } = useFunnelDrag(steps, setSteps);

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
    const body = { name: draft.name.trim() || defaultName, steps };

    // The mutations show their own error; the draft stays
    try {
      if (savedFunnel) {
        await updateFunnel({ funnelId: savedFunnel.id, body });
        selectMode('results');
      } else {
        await addFunnel(body);
        onClose?.();
      }
      setChangedFunnel(undefined);
    } catch {}
  };

  const removeFunnel = () => {
    if (!savedFunnel) return;

    deleteFunnel(savedFunnel.id, { onSettled: () => setIsDeleting(false) });
  };

  const modeChoices: SwitchSelectorChoices<FunnelMode> = [
    { content: content.resultsMode, value: 'results' },
    { content: content.editMode, value: 'edit' },
  ];

  const enteredVisits = report?.steps[0]?.visits ?? 0;
  const convertedVisits = report?.steps.at(-1)?.visits ?? 0;
  const conversionRate = getRate(convertedVisits, enteredVisits);
  const startDate =
    report?.dataSince &&
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
      new Date(report.dataSince)
    );

  return (
    <section
      {...itemProps}
      ref={elementRef}
      hidden={isHidden}
      className={
        isCard
          ? cn(CARD_CLASS_NAME, isExpanded && 'col-span-full')
          : cn(INSIGHTS_SECTION_CLASS_NAME, 'gap-8')
      }
    >
      <div
        className={cn(
          'flex items-center justify-between gap-y-3',
          isCard ? 'gap-x-2' : 'gap-x-6',
          !isCompact && 'flex-wrap'
        )}
      >
        {isCard && (
          <Button
            {...handleProps}
            label={
              content.moveFunnel({ name: draft.name || defaultName }).value
            }
            title={content.moveFunnelHint.value}
            Icon={GripVertical}
            variant="hoverable"
            size="icon-sm"
            className="cursor-grab touch-none active:cursor-grabbing"
          />
        )}
        <h3
          className={cn(
            'min-w-0 flex-1 truncate text-lg font-medium text-text',
            isNameEditable && 'sr-only'
          )}
        >
          {draft.name || defaultName}
        </h3>
        {/* While editing, the name field stands for the title */}
        {isNameEditable && (
          <div className="w-80 max-w-full">
            <Input
              value={draft.name}
              onChange={(event) => editDraft({ name: event.target.value })}
              placeholder={defaultName}
              aria-label={content.nameLabel.value}
              title={content.nameLabel.value}
              maxLength={FUNNEL_NAME_MAX_LENGTH}
            />
          </div>
        )}
        <div className="ms-auto flex items-center gap-2">
          {!isCompact && (
            <SwitchSelector
              choices={modeChoices}
              value={mode}
              onChange={selectMode}
              shape="squircle"
              size="sm"
            />
          )}
          {isCard && (
            <Button
              label={(isExpanded ? content.collapse : content.expand).value}
              title={(isExpanded ? content.collapse : content.expand).value}
              Icon={isExpanded ? Minimize2 : Maximize2}
              variant="hoverable"
              size="icon-md"
              aria-expanded={isExpanded}
              onClick={toggleExpanded}
            />
          )}
        </div>
      </div>

      {((canWrite && isEditing) || hasChanges || onClose) && (
        <div className="flex flex-wrap items-center gap-2">
          {hasChanges && (
            <p className="text-sm text-neutral">{content.unsavedChanges}</p>
          )}
          <div className="ms-auto flex items-center gap-2">
            {(hasChanges || onClose) && (
              <Button
                label={content.discard.value}
                title={content.discard.value}
                Icon={Undo2}
                variant="hoverable"
                size="icon-md"
                onClick={discardChanges}
              />
            )}
            {canWrite && (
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
            )}
          </div>
        </div>
      )}

      {isEditing ? (
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <FunnelPalette
            options={options}
            isLoading={isLoadingOptions}
            hint={choiceStepId ? content.choiceHint : content.paletteHint}
            onAdd={addTarget}
            getDragProps={getTargetProps}
          />
          <FunnelCanvas
            steps={steps}
            sortableRef={sortableRef}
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
          {steps.length > 0 && !report && (
            <Skeleton className={cn('w-full', isCompact ? 'h-72' : 'h-96')} />
          )}
          {report && enteredVisits > 0 && (
            <dl className="flex flex-wrap gap-y-6">
              {!isCompact && (
                <>
                  <Stat
                    label={content.enteredLabel}
                    value={formatNumber(enteredVisits)}
                  />
                  <Stat
                    label={content.convertedLabel}
                    value={formatNumber(convertedVisits)}
                  />
                </>
              )}
              <Stat
                label={content.conversionLabel}
                value={
                  conversionRate === null
                    ? '—'
                    : formatNumber(conversionRate, {
                        style: 'percent',
                        maximumFractionDigits: 1,
                      })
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
              isCompact={isCompact}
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
          {!isCompact && report && enteredVisits > 0 && (
            <div className="flex flex-col gap-1 text-xs text-neutral">
              {startDate && <p>{content.dataSince({ date: startDate })}</p>}
              {report.isTruncated && <p>{content.truncated}</p>}
            </div>
          )}
        </div>
      )}

      {!isCompact &&
        report &&
        report.steps.length > 1 &&
        report.byLocale.length > 0 && (
          <FunnelBreakdown
            funnelId={savedFunnel?.id ?? 'new'}
            report={report}
            segment={segment}
            onSegmentChange={setSegment}
            defaultIsOpen={isBreakdownOpen || isCard}
          />
        )}

      {/* Away from the save button, and quieter: it is the rare action */}
      {canWrite && isEditing && savedFunnel && (
        <div
          className={cn(
            'flex border-t border-neutral/20',
            isCard ? '-mx-5 -mb-5 px-5 py-3' : 'pt-3'
          )}
        >
          <Button
            label={content.deleteFunnel.value}
            Icon={Trash2}
            variant="hoverable"
            color="error"
            isLoading={isRemoving}
            onClick={() => setIsDeleting(true)}
          >
            {content.deleteFunnel}
          </Button>
        </div>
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
    </section>
  );
};
