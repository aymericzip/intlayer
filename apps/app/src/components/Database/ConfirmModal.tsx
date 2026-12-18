import { Button } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import { type FC, type ReactNode, useId, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Text the user must type before confirming. */
export type TypedConfirmation = {
  /** Expected text (table name, environment name, variant key). */
  expected: string;
  /** Label of the field. */
  label: ReactNode;
};

type ConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  /** Destructive action: red confirm button. */
  isDestructive?: boolean;
  isLoading?: boolean;
  /** Keeps the confirm button disabled (blocked action). */
  isConfirmDisabled?: boolean;
  /** Texts to type before the confirm button unlocks (UI-71, UI-72). */
  typedConfirmations?: TypedConfirmation[];
};

/** One field of a typed confirmation. */
const TypedConfirmationField: FC<
  TypedConfirmation & { value: string; onChange: (value: string) => void }
> = ({ expected, label, value, onChange }) => {
  const inputId = useId();

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm">
        {label} <code dir="ltr">{expected}</code>
      </label>
      <Input
        id={inputId}
        dir="ltr"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
};

/**
 * Confirmation of an action. The modal traps and restores focus, and
 * `Escape` closes it (UI-06). With `typedConfirmations`, the confirm button
 * stays disabled until each expected text is typed.
 */
export const ConfirmModal: FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel,
  isDestructive = false,
  isLoading = false,
  isConfirmDisabled = false,
  typedConfirmations = [],
}) => {
  const { actions } = useIntlayer('database-common');
  const [typedValues, setTypedValues] = useState<string[]>([]);
  const isConfirmationTyped = typedConfirmations.every(
    (confirmation, index) => typedValues[index] === confirmation.expected
  );

  const close = () => {
    setTypedValues([]);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={title}
      size="md"
      roundedSize="2xl"
      border
      borderColor="neutral"
      hasCloseButton
    >
      <div className="flex flex-col gap-4 p-4">
        {children}
        {typedConfirmations.map((confirmation, index) => (
          <TypedConfirmationField
            key={confirmation.expected}
            {...confirmation}
            value={typedValues[index] ?? ''}
            onChange={(value) =>
              setTypedValues((previousValues) => {
                const nextValues = [...previousValues];

                nextValues[index] = value;

                return nextValues;
              })
            }
          />
        ))}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            label={actions.cancel.value}
            variant="outline"
            color="text"
            onClick={close}
          >
            {actions.cancel}
          </Button>
          <Button
            label={confirmLabel}
            color={isDestructive ? 'error' : 'text'}
            disabled={isConfirmDisabled || !isConfirmationTyped}
            isLoading={isLoading}
            onClick={() => {
              onConfirm();
              setTypedValues([]);
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
