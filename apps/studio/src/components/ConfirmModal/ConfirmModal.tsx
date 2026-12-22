import { Button } from '@intlayer/design-system/button';
import { FormButton } from '@intlayer/design-system/form';
import { Input } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  type FC,
  type ReactNode,
  type SubmitEvent,
  useId,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';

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

type ConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: ReactNode;
  /** Consequence of the action, shown under the title. */
  description?: ReactNode;
  /** Details shown under the description: names, counts, options. */
  children?: ReactNode;
  confirmLabel: string;
  /** Destructive action: red confirm button. */
  isDestructive?: boolean;
  /**
   * Critical action: Enter only confirms from the confirm button itself, or
   * once the `typedConfirmations` are typed.
   */
  isSensitive?: boolean;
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
  const expectedText = (
    <code dir="ltr" className="font-semibold">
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
 * Confirmation of an action, shared by the whole dashboard. `Escape` and the
 * cancel button close it, `Enter` confirms it (unless `isSensitive`) once the
 * typed confirmations match, and the actions stay visible when the content
 * scrolls.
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
  isSensitive = false,
  isLoading = false,
  isConfirmDisabled = false,
  typedConfirmations = [],
}) => {
  const { cancel } = useIntlayer('confirm-modal');
  const [typedValues, setTypedValues] = useState<string[]>([]);
  const isConfirmationTyped = typedConfirmations.every(
    (confirmation, index) => typedValues[index] === confirmation.expected
  );
  const isLocked = isConfirmDisabled || !isConfirmationTyped;

  const isSubmittedOnEnter = !isSensitive || typedConfirmations.length > 0;

  const close = () => {
    setTypedValues([]);
    onClose();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // React bubbles the event out of the portal, to the form of the page
    event.stopPropagation();
    if (isLocked || isLoading) return;
    onConfirm();
    setTypedValues([]);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={title}
      size="unset"
      className="max-w-xl"
      roundedSize="2xl"
      border
      borderColor="neutral"
      hasCloseButton
      isSubmittedOnEnter={isSubmittedOnEnter}
    >
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[75dvh] min-h-0 flex-col"
      >
        <ScrollFade className="flex min-h-0 flex-col gap-4 overscroll-contain px-5 py-2">
          {description && <p className="text-sm text-neutral">{description}</p>}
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
        <div className="flex shrink-0 flex-wrap justify-end gap-2 p-4">
          <Button
            type="button"
            label={cancel.value}
            variant="outline"
            color="text"
            onClick={close}
          >
            {cancel}
          </Button>
          <FormButton
            type="submit"
            label={confirmLabel}
            color={isDestructive ? 'error' : 'text'}
            disabled={isLocked}
            isLoading={isLoading}
          >
            {confirmLabel}
          </FormButton>
        </div>
      </form>
    </Modal>
  );
};
