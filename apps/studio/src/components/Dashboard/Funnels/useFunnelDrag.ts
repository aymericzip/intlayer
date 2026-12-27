import {
  FUNNEL_MAX_STEPS,
  type FunnelStep,
  type FunnelTarget,
} from '@intlayer/backend-contract/analytics';
import { useSortable } from '@intlayer/design-system/hooks';
import { applyDrop, type DraggedItem, type DropPlace } from './funnelUtils';

/** Id of a page or signal of the list, while it is dragged. */
const getTargetId = ({ type, value }: FunnelTarget): string =>
  JSON.stringify([type, value]);

const parseTargetId = (targetId: string): FunnelTarget => {
  const [type, value] = JSON.parse(targetId) as [FunnelTarget['type'], string];
  return { type, value };
};

/**
 * Drag and drop of the funnel editor: pages and signals from the list, and
 * steps inside the funnel, onto one drop area.
 *
 * @param steps - Steps of the funnel.
 * @param onChange - Called with the steps after a drop.
 */
export const useFunnelDrag = (
  steps: FunnelStep[],
  onChange: (steps: FunnelStep[]) => void
) => {
  const drop = (item: DraggedItem, place: DropPlace) => {
    const nextSteps = applyDrop(steps, item, place);
    if (nextSteps !== steps) onChange(nextSteps);
  };
  const toItem = (targetId: string): DraggedItem => ({
    kind: 'target',
    target: parseTargetId(targetId),
  });

  const { sortableRef, getExternalItemProps } = useSortable({
    isAltOptional: true,
    onMove: ({ itemId, index }) => {
      drop({ kind: 'step', stepId: itemId }, { kind: 'insert', index });
      return itemId;
    },
    canInsert: () => steps.length < FUNNEL_MAX_STEPS,
    onInsert: (targetId, index) =>
      drop(toItem(targetId), { kind: 'insert', index }),
    // A full step, or one with this choice already, would ignore the drop
    canMerge: (targetId, stepId) =>
      applyDrop(steps, toItem(targetId), { kind: 'merge', stepId }) !== steps,
    onMerge: (targetId, stepId) =>
      drop(toItem(targetId), { kind: 'merge', stepId }),
  });

  return {
    sortableRef,
    getTargetProps: (target: FunnelTarget) =>
      getExternalItemProps(getTargetId(target)),
  };
};

/** Props of a page or signal the user drags into the funnel. */
export type FunnelTargetDragProps = ReturnType<
  ReturnType<typeof useFunnelDrag>['getTargetProps']
>;
