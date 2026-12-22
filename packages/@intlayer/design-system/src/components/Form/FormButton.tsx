'use client';

import { Button, type ButtonProps } from '@components/Button';
import { EnterShortcutIcon } from '@components/KeyboardShortcut';
import { useModalContext } from '@components/Modal/ModalContext';
import { SUBMIT_ON_ENTER_ATTRIBUTE } from '@components/Modal/useModalKeyboard';
import type { FC } from 'react';
import { useFormContext, useFormSelector } from './FormBase';

/**
 * `Button` that, as the submit button of a `<Form>`, shows the loading state
 * (and so stays disabled) while the form submits. In a `<Modal>`, Enter
 * triggers it once the form is valid, and the button shows the shortcut.
 */
export const FormButton: FC<ButtonProps> = ({ isLoading, ...props }) => {
  const isSubmitButton = props.type === 'submit';
  const form = useFormContext();
  const submittedForm = isSubmitButton ? form : null;
  const isSubmitting = useFormSelector(
    submittedForm,
    (state) => state.isSubmitting,
    false
  );
  const isValid = useFormSelector(
    submittedForm,
    (state) => state.isValid,
    true
  );
  const modal = useModalContext();
  const isTriggeredByEnter =
    isSubmitButton &&
    isValid &&
    !props.disabled &&
    Boolean(props.children) &&
    Boolean(modal?.isSubmittedOnEnter);

  const enterShortcutProps = isTriggeredByEnter
    ? {
        IconRight: EnterShortcutIcon,
        // An `IconRight` would otherwise align the text to the left
        textAlign: 'center' as const,
        'aria-keyshortcuts': 'Enter',
        [SUBMIT_ON_ENTER_ATTRIBUTE]: '',
      }
    : {};

  return (
    <Button
      isLoading={isLoading || isSubmitting}
      {...enterShortcutProps}
      {...props}
    />
  );
};
