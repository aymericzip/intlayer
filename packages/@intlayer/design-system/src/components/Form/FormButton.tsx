'use client';

import { Button, type ButtonProps } from '@components/Button';
import { EnterShortcutIcon } from '@components/KeyboardShortcut';
import { useModalContext } from '@components/Modal/ModalContext';
import { SUBMIT_ON_ENTER_ATTRIBUTE } from '@components/Modal/useModalKeyboard';
import { useMagneticEffect } from '@hooks/useMagneticEffect';
import { composeRefs } from '@utils/composeRefs';
import type { FC } from 'react';
import {
  useFormContext,
  useFormSelector,
  useIsFormSubmittedOnEnter,
} from './FormBase';

/**
 * `Button` that, as the submit button of a `<Form>`, shows the loading state
 * (and so stays disabled) while the form submits. It shows the Enter shortcut
 * when Enter triggers it: in a `<Modal>` once the form is valid, or in a form
 * with `isSubmittedOnEnter`. It is attracted by the mouse while it can be
 * pressed.
 */
export const FormButton: FC<ButtonProps> = ({ isLoading, ref, ...props }) => {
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
  const isFormSubmittedOnEnter = useIsFormSubmittedOnEnter();
  const canShowShortcut =
    isSubmitButton && !props.disabled && Boolean(props.children);
  const isTriggeredByModal =
    canShowShortcut && isValid && Boolean(modal?.isSubmittedOnEnter);
  const isTriggeredByEnter =
    isTriggeredByModal || (canShowShortcut && isFormSubmittedOnEnter);

  const isBusy = isLoading || isSubmitting;
  const magneticRef = useMagneticEffect<HTMLButtonElement>({
    isEnabled: isSubmitButton && !props.disabled && !isBusy,
  });

  const enterShortcutProps = isTriggeredByEnter
    ? {
        IconRight: EnterShortcutIcon,
        // An `IconRight` would otherwise align the text to the left
        textAlign: 'center' as const,
        'aria-keyshortcuts': 'Enter',
        ...(isTriggeredByModal && { [SUBMIT_ON_ENTER_ATTRIBUTE]: '' }),
      }
    : {};

  return (
    <Button
      isLoading={isBusy}
      {...enterShortcutProps}
      {...props}
      ref={composeRefs(magneticRef, ref)}
    />
  );
};
