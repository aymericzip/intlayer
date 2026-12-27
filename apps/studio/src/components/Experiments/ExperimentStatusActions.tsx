import type {
  ExperimentAPI,
  ExperimentTransition,
} from '@intlayer/backend-contract/experiment';
import {
  useDeleteExperiment,
  useDuplicateExperiment,
  useSession,
  useTransitionExperiment,
} from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import {
  Archive,
  Copy,
  Pause,
  Play,
  Square,
  Trash2,
} from '@intlayer/design-system/icons';
import { App_Dashboard_Experiment_Setup_Path } from '@intlayer/design-system/routes';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { PermissionButton } from '#components/Database/PermissionButton';
import { isProductionEnvironment } from '#components/Database/utils/databaseAccess';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import {
  getAllowedTransitions,
  isExperimentDeletable,
} from './utils/experimentUtils';

const TRANSITION_ICONS = {
  start: Play,
  resume: Play,
  pause: Pause,
  complete: Square,
  archive: Archive,
} as const satisfies Record<ExperimentTransition, typeof Play>;

type PendingAction = 'start' | 'complete' | 'delete' | null;

type ExperimentStatusActionsProps = {
  experiment: ExperimentAPI;
  /** Where to go once the experiment is deleted. */
  onDeleted?: () => void;
};

/**
 * Lifecycle buttons of an experiment. Starting and stopping change what every
 * visitor sees, so they ask for a confirmation, production included.
 */
export const ExperimentStatusActions: FC<ExperimentStatusActionsProps> = ({
  experiment,
  onDeleted,
}) => {
  const { actions } = useIntlayer('experiments-dashboard');
  const { session } = useSession();
  const navigate = useLocalizedNavigate();
  const { track } = useTracker();
  const transitionMutation = useTransitionExperiment();
  const duplicateMutation = useDuplicateExperiment();
  const deleteMutation = useDeleteExperiment();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const isProduction = isProductionEnvironment(session?.environment);

  const runTransition = (transition: ExperimentTransition) =>
    transitionMutation.mutate(
      { experimentKey: experiment.key, transition },
      {
        onSuccess: () => track(`experiment_${transition}`),
        onSettled: () => setPendingAction(null),
      }
    );

  const handleTransition = (transition: ExperimentTransition) => {
    if (transition === 'start' || transition === 'complete') {
      setPendingAction(transition);
      return;
    }

    runTransition(transition);
  };

  const handleDuplicate = () =>
    duplicateMutation.mutate(experiment.key, {
      onSuccess: ({ data }) => {
        if (data)
          navigate({
            to: App_Dashboard_Experiment_Setup_Path,
            params: { experimentKey: data.key },
          });
      },
    });

  const handleDelete = () =>
    deleteMutation.mutate(experiment.key, {
      onSuccess: onDeleted,
      onSettled: () => setPendingAction(null),
    });

  /** Secondary action, reduced to its icon so the lifecycle stands out. */
  const renderIconButton = (
    label: string,
    Icon: typeof Play,
    onClick: () => void,
    options: { isDestructive?: boolean; isLoading?: boolean } = {}
  ) => (
    <PermissionButton
      permission="experiment:write"
      hint={label}
      variant="hoverable"
      color={options.isDestructive ? 'error' : 'text'}
      size="icon-md"
      Icon={Icon}
      label={label}
      isLoading={options.isLoading}
      onClick={onClick}
    />
  );

  const transitions = getAllowedTransitions(experiment.status);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {renderIconButton(actions('duplicate').value, Copy, handleDuplicate, {
        isLoading: duplicateMutation.isPending,
      })}
      {transitions.includes('archive') &&
        renderIconButton(
          actions('archive').value,
          Archive,
          () => handleTransition('archive'),
          { isLoading: transitionMutation.isPending }
        )}
      {isExperimentDeletable(experiment.status) &&
        renderIconButton(
          actions('delete').value,
          Trash2,
          () => setPendingAction('delete'),
          { isDestructive: true }
        )}
      {transitions
        .filter((transition) => transition !== 'archive')
        .map((transition) => (
          <PermissionButton
            key={transition}
            permission="experiment:write"
            // Starting is the one thing left to do on a draft or a pause
            variant={
              transition === 'start' || transition === 'resume'
                ? 'default'
                : 'outline'
            }
            color="text"
            Icon={TRANSITION_ICONS[transition]}
            label={actions(transition).value}
            isLoading={transitionMutation.isPending}
            onClick={() => handleTransition(transition)}
          >
            {actions(transition)}
          </PermissionButton>
        ))}

      <ConfirmModal
        isOpen={pendingAction === 'start'}
        onClose={() => setPendingAction(null)}
        onConfirm={() => runTransition('start')}
        title={actions('confirmStartTitle')}
        confirmLabel={actions('start').value}
        isLoading={transitionMutation.isPending}
      >
        <p className="text-sm text-neutral">{actions('confirmStartBody')}</p>
        {isProduction && (
          <p className="text-sm font-medium text-warning">
            {actions('confirmStartProduction')}
          </p>
        )}
      </ConfirmModal>
      <ConfirmModal
        isOpen={pendingAction === 'complete'}
        onClose={() => setPendingAction(null)}
        onConfirm={() => runTransition('complete')}
        title={actions('confirmCompleteTitle')}
        confirmLabel={actions('complete').value}
        isDestructive
        isLongPress={false}
        isLoading={transitionMutation.isPending}
      >
        <p className="text-sm text-neutral">{actions('confirmCompleteBody')}</p>
      </ConfirmModal>
      <ConfirmModal
        isOpen={pendingAction === 'delete'}
        onClose={() => setPendingAction(null)}
        onConfirm={handleDelete}
        title={actions('confirmDeleteTitle')}
        confirmLabel={actions('delete').value}
        isDestructive
        isLoading={deleteMutation.isPending}
      >
        <p dir="ltr" className="font-mono text-sm">
          {experiment.key}
        </p>
        <p className="text-sm text-neutral">{actions('confirmDeleteBody')}</p>
      </ConfirmModal>
    </div>
  );
};
