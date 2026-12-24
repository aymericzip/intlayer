'use client';

import { CopyButton } from '@components/CopyButton';
import { FormButton } from '@components/Form';
import { Input } from '@components/Input';
import { LongPressButton } from '@components/LongPressButton';
import { Modal, ModalActions } from '@components/Modal';
import { ScrollFade } from '@components/ScrollFade';
import {
  type FC,
  type ReactNode,
  type SubmitEvent,
  useId,
  useState,
} from 'react';

/** Time to hold the confirm button of a critical deletion. */
const SENSITIVE_HOLD_DURATION_MS = 1200;

/** Text the user must type before confirming. */
export type TypedConfirmation = {
  /** Expected text (table name, environment name, email). */
  expected: string;
  /**
   * Label of the field, followed by the expected text. A function places the
   * expected text inside the sentence itself.
   */
  label: ReactNode | ((expected: ReactNode) => ReactNode);
};

export type ConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: ReactNode;
  /** Consequence of the action, shown under the title. */
  description?: ReactNode;
  /** Details shown under the description: names, counts, options. */
  children?: ReactNode;
  confirmLabel: string;
  /** Deletion or loss of data: red button, to hold until it is full. */
  isDestructive?: boolean;
  /**
   * Whether the confirm button must be held. Defaults to `isDestructive`: turn
   * it off for a red action that is easy to undo.
   */
  isLongPress?: boolean;
  /** Critical action: the button must be held longer. */
  isSensitive?: boolean;
  isLoading?: boolean;
  /** Keeps the confirm button disabled (blocked action). */
  isConfirmDisabled?: boolean;
  /** Texts to type before the confirm button unlocks. */
  typedConfirmations?: TypedConfirmation[];
};

/** One field of a typed confirmation, its expected text ready to be copied. */
const TypedConfirmationField: FC<
  TypedConfirmation & { value: string; onChange: (value: string) => void }
> = ({ expected, label, value, onChange }) => {
  const inputId = useId();
  const expectedText = (
    <code dir="ltr" className="font-semibold wrap-anywhere">
      {expected}
    </code>
  );

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm">
        {typeof label === 'function' ? (
          label(expectedText)
        ) : (
          <>
            {label} {expectedText}
          </>
        )}
      </label>
      <div className="flex items-center gap-2">
        <Input
          id={inputId}
          dir="ltr"
          autoComplete="off"
          className="min-w-0 flex-1"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <CopyButton content={expected} />
      </div>
    </div>
  );
};

/**
 * Confirmation of an action, shared by every app. Escape and the cancel button
 * close it. Enter confirms it, once the `typedConfirmations` match; a
 * destructive action needs the button, or Enter, to be held.
 */
export const ConfirmModal: FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  children,
  confirmLabel,
  isDestructive = false,
  isLongPress = isDestructive,
  isSensitive = false,
  isLoading = false,
  isConfirmDisabled = false,
  typedConfirmations = [],
}) => {
  const [typedValues, setTypedValues] = useState<string[]>([]);
  const isConfirmationTyped = typedConfirmations.every(
    (confirmation, index) => typedValues[index] === confirmation.expected
  );
  const isLocked = isConfirmDisabled || !isConfirmationTyped;
  const hasContent = Boolean(children) || typedConfirmations.length > 0;

  const close = () => {
    setTypedValues([]);
    onClose();
  };

  const confirm = () => {
    if (isLocked || isLoading) return;
    onConfirm();
    setTypedValues([]);
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // React bubbles the event out of the portal, to the form of the page
    event.stopPropagation();
    // Enter in a field submits the form, without holding the button
    if (!isLongPress) confirm();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={title}
      description={description}
      size="md"
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        {hasContent && (
          <ScrollFade className="flex min-h-0 flex-col gap-4 overscroll-contain px-6 pt-4 pb-1">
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
          </ScrollFade>
        )}
        <ModalActions className="mt-0 p-6">
          {isLongPress ? (
            <LongPressButton
              label={confirmLabel}
              onLongPress={confirm}
              durationMs={isSensitive ? SENSITIVE_HOLD_DURATION_MS : undefined}
              disabled={isLocked}
              isLoading={isLoading}
            >
              {confirmLabel}
            </LongPressButton>
          ) : (
            <FormButton
              type="submit"
              label={confirmLabel}
              color={isDestructive ? 'error' : 'text'}
              disabled={isLocked}
              isLoading={isLoading}
            >
              {confirmLabel}
            </FormButton>
          )}
        </ModalActions>
      </form>
    </Modal>
  );
};
