import type { FlagAPI } from '@intlayer/backend-contract/flag';
import type { useUpdateFlagValue } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';

export type FlagChange = {
  flag: Pick<FlagAPI, 'key' | 'value'>;
  value: FlagAPI['value'];
};

type ConfirmFlagChangeModalProps = {
  change: FlagChange | null;
  onClose: () => void;
  /** Shared with the list so the row displays the pending value. */
  updateFlagValue: Pick<
    ReturnType<typeof useUpdateFlagValue>,
    'mutate' | 'isPending'
  >;
};

/** Shows the current and proposed values before applying a production change. */
export const ConfirmFlagChangeModal: FC<ConfirmFlagChangeModalProps> = ({
  change,
  onClose,
  updateFlagValue,
}) => {
  const { production } = useIntlayer('flags-dashboard');

  return (
    <ConfirmModal
      isOpen={change !== null}
      onClose={onClose}
      onConfirm={() => {
        if (!change) return;
        updateFlagValue.mutate(
          { flagKey: change.flag.key, value: change.value },
          { onSettled: onClose }
        );
      }}
      title={production.title}
      confirmLabel={production.confirmLabel.value}
      isLoading={updateFlagValue.isPending}
    >
      {change && (
        <p dir="ltr" className="font-mono text-sm">
          {change.flag.key}: {String(change.flag.value)} →{' '}
          <span className="font-bold">{String(change.value)}</span>
        </p>
      )}
      <p className="text-sm text-neutral">{production.description}</p>
    </ConfirmModal>
  );
};
