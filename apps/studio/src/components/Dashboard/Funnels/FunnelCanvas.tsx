import type {
  FunnelStep,
  FunnelTarget,
} from '@intlayer/backend-contract/analytics';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { GripVertical, Plus, X } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import {
  type FC,
  Fragment,
  type KeyboardEvent,
  useEffect,
  useRef,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { FunnelTargetLabel } from './FunnelTargetLabel';
import { applyDrop, type DropPlace, removeTarget } from './funnelUtils';
import {
  FUNNEL_STEP_ATTRIBUTE,
  type FunnelDragProps,
  type useFunnelDrag,
} from './useFunnelDrag';

/** Line where a dropped step lands. */
const InsertionLine: FC<{ isVisible: boolean }> = ({ isVisible }) => (
  <li
    aria-hidden
    className={cn(
      'h-0.5 rounded-full bg-text transition-opacity',
      isVisible ? 'opacity-100' : 'opacity-0'
    )}
  />
);

type StepCardProps = {
  step: FunnelStep;
  position: number;
  isDropTarget: boolean;
  /** Whether the next click in the list adds a choice to this step. */
  isAddingChoice: boolean;
  dragProps: FunnelDragProps;
  onAddChoice: () => void;
  onRemoveTarget: (target: FunnelTarget) => void;
  onRemove: () => void;
  onMove: (offset: -1 | 1) => void;
};

/** One step: its handle, its pages and signals. */
const StepCard: FC<StepCardProps> = ({
  step,
  position,
  isDropTarget,
  isAddingChoice,
  dragProps,
  onAddChoice,
  onRemoveTarget,
  onRemove,
  onMove,
}) => {
  const content = useIntlayer('analytics-funnels');

  const handleGripKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;

    event.preventDefault();
    onMove(event.key === 'ArrowUp' ? -1 : 1);
  };

  return (
    <li {...{ [FUNNEL_STEP_ATTRIBUTE]: step.id }}>
      <Container
        roundedSize="xl"
        border
        transparency="none"
        className={cn(
          'overflow-hidden transition-shadow',
          (isDropTarget || isAddingChoice) && 'ring-2 ring-text'
        )}
      >
        <div className="flex items-start gap-2 p-3">
          <span className="cursor-grab active:cursor-grabbing" {...dragProps}>
            <Button
              label={content.moveStep({ number: position }).value}
              title={content.moveHint.value}
              Icon={GripVertical}
              variant="hoverable"
              size="icon-sm"
              className="cursor-[inherit]"
              onKeyDown={handleGripKeyDown}
            />
          </span>
          <span className="pt-1 text-sm font-medium text-neutral tabular-nums">
            {position}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
            {step.targets.map((target, index) => (
              <Fragment key={`${target.type}:${target.value}`}>
                {index > 0 && (
                  <span className="text-xs text-neutral">{content.or}</span>
                )}
                <span className="flex max-w-full min-w-0 items-center gap-0.5 rounded-lg bg-neutral/10 py-0.5 ps-2 pe-0.5">
                  <FunnelTargetLabel target={target} />
                  {step.targets.length > 1 && (
                    <Button
                      label={content.removeTarget({ name: target.value }).value}
                      Icon={X}
                      variant="hoverable"
                      size="icon-sm"
                      onClick={() => onRemoveTarget(target)}
                    />
                  )}
                </span>
              </Fragment>
            ))}
            <Button
              label={content.addChoice.value}
              title={content.addChoice.value}
              Icon={Plus}
              variant="hoverable"
              size="icon-sm"
              aria-pressed={isAddingChoice}
              onClick={onAddChoice}
            />
          </div>
          <Button
            label={content.removeStep({ number: position }).value}
            Icon={X}
            variant="hoverable"
            size="icon-sm"
            onClick={onRemove}
          />
        </div>
      </Container>
    </li>
  );
};

type FunnelCanvasProps = {
  steps: FunnelStep[];
  drag: ReturnType<typeof useFunnelDrag>;
  choiceStepId: string | null;
  onChoiceStepChange: (stepId: string | null) => void;
  onChange: (steps: FunnelStep[]) => void;
};

/** Funnel being built: ordered steps, each a drop target. */
export const FunnelCanvas: FC<FunnelCanvasProps> = ({
  steps,
  drag: { isDragging, dropPlace, getDragProps, dropAreaProps },
  choiceStepId,
  onChoiceStepChange,
  onChange,
}) => {
  const content = useIntlayer('analytics-funnels');
  const areaRef = useRef<HTMLDivElement>(null);
  /** Step moved with the keyboard, whose grip gets the focus back. */
  const movedStepIdRef = useRef<string | null>(null);

  // Reordering the list detaches the moved step, which drops the focus
  useEffect(() => {
    if (!movedStepIdRef.current) return;

    areaRef.current
      ?.querySelector<HTMLElement>(
        `[${FUNNEL_STEP_ATTRIBUTE}="${CSS.escape(movedStepIdRef.current)}"] button`
      )
      ?.focus();
    movedStepIdRef.current = null;
  }, [steps]);

  const isInsertedAt = (index: number, place: DropPlace | null): boolean =>
    place?.kind === 'insert' && place.index === index;

  return (
    <div
      ref={areaRef}
      {...dropAreaProps}
      className={cn(
        'flex min-h-72 min-w-0 flex-col rounded-2xl p-2 transition-colors',
        isDragging && 'bg-neutral/5'
      )}
    >
      {steps.length > 0 && (
        <ol className="flex flex-col gap-1.5">
          {steps.map((step, index) => {
            return (
              <Fragment key={step.id}>
                <InsertionLine isVisible={isInsertedAt(index, dropPlace)} />
                <StepCard
                  step={step}
                  position={index + 1}
                  isDropTarget={
                    dropPlace?.kind === 'merge' && dropPlace.stepId === step.id
                  }
                  isAddingChoice={choiceStepId === step.id}
                  dragProps={getDragProps({ kind: 'step', stepId: step.id })}
                  onAddChoice={() =>
                    onChoiceStepChange(
                      choiceStepId === step.id ? null : step.id
                    )
                  }
                  onRemoveTarget={(target) =>
                    onChange(removeTarget(steps, step.id, target))
                  }
                  onRemove={() =>
                    onChange(steps.filter(({ id }) => id !== step.id))
                  }
                  onMove={(offset) => {
                    const nextSteps = applyDrop(
                      steps,
                      { kind: 'step', stepId: step.id },
                      {
                        kind: 'insert',
                        index: Math.max(
                          0,
                          offset === 1 ? index + 2 : index - 1
                        ),
                      }
                    );

                    if (nextSteps === steps) return;
                    movedStepIdRef.current = step.id;
                    onChange(nextSteps);
                  }}
                />
              </Fragment>
            );
          })}
          <InsertionLine isVisible={isInsertedAt(steps.length, dropPlace)} />
        </ol>
      )}
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-neutral/30 p-4 text-center text-sm text-neutral',
          steps.length > 0 && 'mt-2 flex-none',
          isInsertedAt(steps.length, dropPlace) && 'border-text text-text'
        )}
      >
        <p className="font-medium">{content.dropHint}</p>
        <p className="text-xs">
          {steps.length > 0 ? content.mergeHint : content.clickHint}
        </p>
      </div>
    </div>
  );
};
