'use client';

import { useUser } from '@api/useUser';
import { Check, X } from '@components/Icons';
import {
  type ChangeEventHandler,
  type FC,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { Button } from '../Button';
import {
  AutoCompleteTextarea,
  type AutoSizedTextAreaProps,
  type ContentEditableTextAreaHandle,
} from '../TextArea';
import { useCommitOnBlur } from './useCommitOnBlur';

export type ContentEditorStartActionsProps = {
  /** Draft being typed. */
  text: string;
  /** Inserts at the caret, or at the end when the caret is elsewhere. */
  onInsert: (text: string) => void;
};

/** Props for the ContentEditorTextArea component */
export type ContentEditorTextAreaProps = {
  /** The current content to display and edit */
  children: string;
  /** Callback function called when content is saved/validated */
  onContentChange: (content: string) => void;
  /** Whether the editor is disabled */
  disabled?: boolean;
  /** Optional validation function to check content validity */
  validate?: (content: string) => boolean;
  /** Additional buttons to display alongside edit actions */
  additionalButtons?: ReactNode;
  /**
   * Saves the draft when the focus leaves the editor, instead of waiting for
   * the save button.
   */
  isCommittedOnBlur?: boolean;
  /** Shown under the start of the text, with the draft being typed. */
  StartActions?: FC<ContentEditorStartActionsProps>;
} & Omit<AutoSizedTextAreaProps, 'children'>;

const ContentEditorTextAreaDraft: FC<ContentEditorTextAreaProps> = ({
  children,
  onContentChange,
  disabled,
  validate,
  additionalButtons,
  isCommittedOnBlur = false,
  StartActions,
  ...props
}) => {
  const { isAuthenticated } = useUser();
  const editorRef = useRef<ContentEditableTextAreaHandle>(null);
  const { trackDraft, clearDraft, handleBlur } = useCommitOnBlur({
    isEnabled: isCommittedOnBlur && !disabled,
    onCommit: onContentChange,
    validate,
  });
  const [newValue, setNewValue] = useState<string>(children);
  const [resetIncrementor, setResetIncrementor] = useState<number>(0); // To reset the textarea on cancel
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

  const handleOnContentChange: ChangeEventHandler<HTMLTextAreaElement> = (
    e
  ) => {
    const draft = e.currentTarget.value ?? '';
    trackDraft(draft);
    setNewValue(draft);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !disabled && isValid) {
      e.preventDefault();
      handleValid();
    } else if (e.key === 'Escape' && isEdited) {
      e.preventDefault();
      handleCancel();
    }
  };

  const isValid = validate?.(newValue) ?? true;

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- blur bubbling from the fields inside
    <fieldset
      className="flex size-full min-w-0 flex-col items-center justify-between gap-2"
      aria-label="Content editor textarea"
      onBlur={handleBlur}
    >
      <AutoCompleteTextarea
        onChange={handleOnContentChange}
        onKeyDown={handleKeyDown}
        key={resetIncrementor}
        variant="invisible"
        className="size-full"
        value={children}
        editorRef={editorRef}
        isActive={isAuthenticated}
        disabled={disabled}
        aria-label="Editable textarea content"
        aria-describedby={
          isEdited || additionalButtons
            ? 'content-editor-textarea-actions'
            : undefined
        }
        aria-invalid={!isValid}
        {...props}
      />
      {(isEdited || additionalButtons || StartActions) && (
        <fieldset
          id="content-editor-textarea-actions"
          className="flex w-full min-w-0 items-center justify-end gap-2"
          aria-label="Edit actions"
        >
          {StartActions && (
            <StartActions
              text={newValue}
              onInsert={(text) => editorRef.current?.insertText(text)}
            />
          )}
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
                aria-describedby={
                  !isValid ? 'textarea-validation-error' : undefined
                }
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
 * ContentEditorTextArea Component
 *
 * An inline editing component for multi-line text with autocomplete functionality,
 * user authentication integration, and validation support. This component combines
 * the auto-sizing textarea with smart autocomplete features.
 *
 * ## Features
 * - **Auto-sizing Textarea**: Automatically adjusts height to content
 * - **Autocomplete Integration**: Smart text completion when user is authenticated
 * - **Validation Support**: Optional content validation with visual feedback
 * - **Action Buttons**: Built-in save/cancel with support for additional buttons
 * - **Keyboard Shortcuts**: Enter to save, Escape to cancel
 * - **User Authentication**: Autocomplete features activate based on auth status
 * - **Accessibility**: Full ARIA support and keyboard navigation
 *
 * ## Accessibility
 * - Proper ARIA labels and descriptions for all controls
 * - Keyboard navigation (Tab, Enter, Escape)
 * - Screen reader support for validation states and user auth status
 * - Focus management and visual indicators
 *
 * @param children - Current textarea content
 * @param onContentChange - Callback when content is saved
 * @param disabled - Whether the editor is disabled
 * @param validate - Optional validation function
 * @param additionalButtons - Extra buttons to display
 * @param props - Additional AutoSizedTextArea component props
 */
export const ContentEditorTextArea: FC<ContentEditorTextAreaProps> = (
  props
) => (
  // Starts a new draft when the value changes from outside
  <ContentEditorTextAreaDraft key={props.children} {...props} />
);
