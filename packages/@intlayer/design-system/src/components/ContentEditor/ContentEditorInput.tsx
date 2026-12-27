'use client';

import { Check, X } from '@components/Icons';
import {
  type ChangeEventHandler,
  type FC,
  type ReactNode,
  useState,
} from 'react';
import { Button } from '../Button';
import { Input, type InputProps } from '../Input';
import { useCommitOnBlur } from './useCommitOnBlur';

/** Props for the ContentEditorInput component */
export type ContentEditorInputProps = {
  /** The current content to display and edit */
  children: InputProps['value'];
  /** Callback function called when content is saved/validated */
  onContentChange: (content: InputProps['value']) => void;
  /** Whether the editor is disabled */
  disabled?: boolean;
  /** Optional validation function to check content validity */
  validate?: (content: InputProps['value']) => boolean;
  /** Additional buttons to display alongside edit actions */
  additionalButtons?: ReactNode;
  /**
   * Saves the draft when the focus leaves the editor, instead of waiting for
   * the save button.
   */
  isCommittedOnBlur?: boolean;
} & Omit<InputProps, 'children'>;

const ContentEditorInputDraft: FC<ContentEditorInputProps> = ({
  children,
  onContentChange,
  disabled,
  validate,
  additionalButtons,
  isCommittedOnBlur = false,
  ...props
}) => {
  const { trackDraft, clearDraft, handleBlur } = useCommitOnBlur({
    isEnabled: isCommittedOnBlur && !disabled,
    onCommit: onContentChange,
    validate,
  });
  const [newValue, setNewValue] = useState<InputProps['value']>(children);
  const [resetIncrementor, setResetIncrementor] = useState<number>(0); // To reset the div on cancel
  const isEdited: boolean = newValue !== children;

  const handleCancel = () => {
    clearDraft();
    setNewValue(children);
    setResetIncrementor((prev) => prev + 1);
  };

  const handleValid = () => {
    clearDraft();
    onContentChange(newValue);
  };

  const handleOnContentChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    trackDraft(e.currentTarget.value);
    setNewValue(e.currentTarget.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !disabled && isValid) {
      e.preventDefault();
      handleValid();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  const isValid = validate?.(newValue) ?? true;

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- blur bubbling from the fields inside
    <fieldset
      className="flex size-full min-w-0 flex-col items-center justify-between gap-2"
      aria-label="Content editor input"
      onBlur={handleBlur}
    >
      <Input
        onChange={handleOnContentChange}
        onKeyDown={handleKeyDown}
        key={resetIncrementor}
        aria-label="Editable input value"
        aria-describedby={
          isEdited || additionalButtons
            ? 'content-editor-input-actions'
            : undefined
        }
        aria-invalid={!isValid}
        variant="invisible"
        className="size-full"
        defaultValue={children}
        disabled={disabled}
        {...props}
      />
      {(isEdited || additionalButtons) && (
        <fieldset
          id="content-editor-input-actions"
          className="flex w-full min-w-0 items-center justify-end gap-2"
          aria-label="Edit actions"
        >
          {isEdited && (
            <>
              <Button
                Icon={Check}
                label={`Save changes${!isValid ? ' (invalid content)' : ''}`}
                variant="hoverable"
                color="text"
                size="icon-sm"
                className="cursor-pointer hover:scale-110"
                disabled={disabled || !isValid}
                onClick={handleValid}
                aria-describedby={!isValid ? 'validation-error' : undefined}
              />
              <Button
                Icon={X}
                label="Cancel changes"
                variant="hoverable"
                size="icon-sm"
                color="text"
                className="cursor-pointer hover:scale-110"
                onClick={handleCancel}
                disabled={disabled}
              />
            </>
          )}
          {additionalButtons}
        </fieldset>
      )}
    </fieldset>
  );
};

/**
 * ContentEditorInput Component
 *
 * An inline editing component for single-line text input with validation,
 * cancel/save functionality, and support for additional action buttons.
 *
 * ## Features
 * - **Inline Input Editing**: Edit single-line content with immediate feedback
 * - **Validation Support**: Optional content validation with visual feedback
 * - **Action Buttons**: Built-in save/cancel with support for additional buttons
 * - **Keyboard Shortcuts**: Enter to save, Escape to cancel
 * - **Accessibility**: Full ARIA support and keyboard navigation
 * - **State Management**: Handles editing states and validation
 *
 * ## Accessibility
 * - Proper ARIA labels and descriptions for all controls
 * - Keyboard navigation (Tab, Enter, Escape)
 * - Screen reader support for validation states
 * - Focus management and visual indicators
 *
 * @param children - Current input value
 * @param onContentChange - Callback when content is saved
 * @param disabled - Whether the editor is disabled
 * @param validate - Optional validation function
 * @param additionalButtons - Extra buttons to display
 * @param props - Additional Input component props
 */
export const ContentEditorInput: FC<ContentEditorInputProps> = (props) => (
  // Starts a new draft when the value changes from outside
  <ContentEditorInputDraft key={String(props.children)} {...props} />
);
