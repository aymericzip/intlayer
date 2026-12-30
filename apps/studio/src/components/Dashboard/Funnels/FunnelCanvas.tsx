import type {
  FunnelStep,
  FunnelTarget,
} from '@intlayer/backend-contract/analytics';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  getSortableItemProps,
  getSortableListProps,
  SORTABLE_HANDLE_PROPS,
} from '@intlayer/design-system/hooks';
import { GripVertical, Plus, X } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import { type FC, Fragment, type RefCallback } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FunnelTargetLabel } from './FunnelTargetLabel';
import { removeTarget } from './funnelUtils';

type StepCardProps = {
  step: FunnelStep;
  position: number;
  /** Whether the next click in the list adds a choice to this step. */
  isAddingChoice: boolean;
  onAddChoice: () => void;
  onRemoveTarget: (target: FunnelTarget) => void;
  onRemove: () => void;
};

/** One step: its handle, its pages and signals. */
const StepCard: FC<StepCardProps> = ({
  step,
  position,
  isAddingChoice,
  onAddChoice,
  onRemoveTarget,
  onRemove,
}) => {
  const content = useIntlayer('analytics-funnels');

  return (
    <li {...getSortableItemProps(step.id)} className="group/step">
      <Container
        roundedSize="xl"
        border
        transparency="none"
        className={cn(
          'overflow-hidden transition-shadow group-data-[sortable-merge]/step:ring-2 group-data-[sortable-merge]/step:ring-text',
          isAddingChoice && 'ring-2 ring-text'
        )}
      >
        <div className="flex items-start gap-2 p-3">
          <Button
            {...SORTABLE_HANDLE_PROPS}
            label={content.moveStep({ number: position }).value}
            title={content.moveHint.value}
            Icon={GripVertical}
            variant="hoverable"
            size="icon-sm"
            className="cursor-grab active:cursor-grabbing"
          />
          <span className="pt-1 text-sm font-medium text-neutral tabular-nums">
            {position}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
            {step.targets.map((target, index) => (
              <Fragment key={`${target.type}:${target.value}`}>
                {index > 0 && (
                  <span className="text-xs text-neutral">{content.or}</span>
                )}
                <span
                  className={cn(
                    'flex max-w-full min-w-0 items-center gap-0.5 rounded-lg bg-neutral/10 py-0.5 ps-2',
                    // The remove button brings its own space
                    step.targets.length > 1 ? 'pe-0.5' : 'pe-2'
                  )}
                >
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
  /** Ref of the drop area, from `useFunnelDrag`. */
  sortableRef: RefCallback<HTMLElement>;
  choiceStepId: string | null;
  onChoiceStepChange: (stepId: string | null) => void;
  onChange: (steps: FunnelStep[]) => void;
};

/** Funnel being built: ordered steps, each a drop target. */
export const FunnelCanvas: FC<FunnelCanvasProps> = ({
  steps,
  sortableRef,
  choiceStepId,
  onChoiceStepChange,
  onChange,
}) => {
  const content = useIntlayer('analytics-funnels');

  return (
    <div
      ref={sortableRef}
      className="relative flex min-h-72 min-w-0 flex-col gap-2 rounded-2xl p-2 transition-colors data-sorting:bg-neutral/5"
    >
      {/* Kept without any step, as it opens to receive the first one */}
      <ol {...getSortableListProps('steps')} className="flex flex-col gap-2">
        {steps.map((step, index) => (
          <StepCard
            key={step.id}
            step={step}
            position={index + 1}
            isAddingChoice={choiceStepId === step.id}
            onAddChoice={() =>
              onChoiceStepChange(choiceStepId === step.id ? null : step.id)
            }
            onRemoveTarget={(target) =>
              onChange(removeTarget(steps, step.id, target))
            }
            onRemove={() => onChange(steps.filter(({ id }) => id !== step.id))}
          />
        ))}
      </ol>
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-neutral/30 p-4 text-center text-sm text-neutral',
          steps.length > 0 && 'flex-none'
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
