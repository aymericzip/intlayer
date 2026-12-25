'use client';

import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Marks the button that Enter triggers from anywhere in the modal. With the
 * `hold` value, Enter must be held: the button takes the focus and the key.
 */
export const SUBMIT_ON_ENTER_ATTRIBUTE = 'data-submit-on-enter';

const TABBABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'iframe',
  'summary',
  '[contenteditable="true"]',
  '[tabindex]',
].join(',');

/** Elements with their own Enter behavior, which the modal must not override. */
const ENTER_HANDLING_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'summary',
  '[contenteditable="true"]',
  '[role="button"]',
  '[role="combobox"]',
  '[role="option"]',
].join(',');

/** Same without the single line fields, which do nothing of a held Enter. */
const HELD_ENTER_HANDLING_SELECTOR = ENTER_HANDLING_SELECTOR.replace(
  /\binput\b/,
  'input:is([type="checkbox"], [type="radio"], [type="file"], [type="button"], [type="submit"], [type="reset"])'
);

/** Choice of a switch that is already selected: Enter does nothing on it. */
const SELECTED_CHOICE_SELECTOR = 'button[role="tab"][aria-selected="true"]';

const TEXT_FIELD_SELECTOR = [
  'form textarea:not(:disabled)',
  'form input:not(:disabled):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"])',
].join(',');

/** Opened modals, the last one being on top. */
const openedModals: HTMLElement[] = [];

const isVisible = (element: HTMLElement): boolean =>
  element.checkVisibility?.({ visibilityProperty: true }) ?? true;

const getTabbableElements = (dialog: HTMLElement): HTMLElement[] =>
  Array.from(dialog.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(
    (element) =>
      element.tabIndex >= 0 && !element.closest('[inert]') && isVisible(element)
  );

/**
 * `[data-autofocus]`, else the first text field of a form, else the dialog. A
 * combobox opens its list on focus, so it is only focused when marked.
 */
const getInitialFocus = (dialog: HTMLElement): HTMLElement => {
  const markedElement = dialog.querySelector<HTMLElement>('[data-autofocus]');

  if (markedElement) return markedElement;

  const textField = dialog.querySelector<HTMLElement>(TEXT_FIELD_SELECTOR);

  return textField && textField.getAttribute('role') !== 'combobox'
    ? textField
    : dialog;
};

/** Frames during which a refused initial focus is tried again. */
const MAX_FOCUS_FRAMES = 30;

/**
 * Focuses the initial element, trying again on the next frames while the
 * browser refuses it: an element with a CSS transition stays hidden for the
 * frame that shows the modal. Stops once the focus is in the dialog.
 *
 * @returns Cancels the next tries.
 */
const focusInitialElement = (dialog: HTMLElement): (() => void) => {
  let frameId = 0;
  let remainingFrames = MAX_FOCUS_FRAMES;

  const tryFocus = () => {
    getInitialFocus(dialog).focus({ preventScroll: true });

    if (dialog.contains(document.activeElement) || remainingFrames === 0)
      return;

    remainingFrames -= 1;
    frameId = requestAnimationFrame(() => {
      // The user may have moved the focus in the meantime
      if (!dialog.contains(document.activeElement)) tryFocus();
    });
  };

  tryFocus();

  return () => cancelAnimationFrame(frameId);
};

/** Keeps Tab inside the dialog, wrapping at both ends. */
const trapTab = (event: KeyboardEvent, dialog: HTMLElement) => {
  const { activeElement } = document;
  const isFocusInside = dialog.contains(activeElement);

  // Lists rendered in the body (Select) manage Tab themselves
  if (!isFocusInside && activeElement !== document.body) return;

  const tabbableElements = getTabbableElements(dialog);
  const firstElement = tabbableElements[0] ?? dialog;
  const lastElement = tabbableElements[tabbableElements.length - 1] ?? dialog;
  const isOnDialog = !isFocusInside || activeElement === dialog;
  const edgeElement = event.shiftKey ? firstElement : lastElement;

  if (!isOnDialog && activeElement !== edgeElement) return;

  event.preventDefault();
  (event.shiftKey ? lastElement : firstElement).focus();
};

/** Triggers the submit button of the dialog, unless the target handles Enter. */
const submitOnEnter = (event: KeyboardEvent, dialog: HTMLElement) => {
  const target = event.target as HTMLElement;
  const hasModifier =
    event.metaKey || event.ctrlKey || event.altKey || event.shiftKey;

  // `repeat`: the Enter press that opened the modal must not confirm it
  if (event.repeat || event.isComposing || hasModifier) return;
  if (target !== document.body && !dialog.contains(target)) return;

  const submitButtons = dialog.querySelectorAll<HTMLButtonElement>(
    `button[${SUBMIT_ON_ENTER_ATTRIBUTE}]:not(:disabled)`
  );
  const [submitButton] = submitButtons;

  if (!submitButton || submitButtons.length !== 1) return;

  const isHeld =
    submitButton.getAttribute(SUBMIT_ON_ENTER_ATTRIBUTE) === 'hold';

  if (
    !target.closest(SELECTED_CHOICE_SELECTOR) &&
    target.closest(
      isHeld ? HELD_ENTER_HANDLING_SELECTOR : ENTER_HANDLING_SELECTOR
    )
  )
    return;

  event.preventDefault();

  if (!isHeld) {
    submitButton.click();
    return;
  }

  // Focused, the button also receives the release of the key
  submitButton.focus({ preventScroll: true });
  submitButton.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
  );
};

type UseModalKeyboardOptions = {
  dialogRef: RefObject<HTMLElement | null>;
  isOpen: boolean;
  onClose?: () => void;
};

/**
 * Keyboard behavior of a modal: focus moves in on open and back on close, Tab
 * stays inside, Escape closes and Enter submits. Only the modal on top reacts.
 */
export const useModalKeyboard = ({
  dialogRef,
  isOpen,
  onClose,
}: UseModalKeyboardOptions) => {
  const onCloseRef = useRef(onClose);
  const previousElementRef = useRef<Element | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (!isOpen || !dialog) return;

    previousElementRef.current = document.activeElement;

    const cancelInitialFocus = focusInitialElement(dialog);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        openedModals[openedModals.length - 1] !== dialog
      )
        return;

      if (event.key === 'Tab') {
        trapTab(event, dialog);
      } else if (event.key === 'Enter') {
        submitOnEnter(event, dialog);
      } else if (event.key === 'Escape' && onCloseRef.current) {
        // The browser closes an opened popover first
        if (dialog.querySelector('[popover="auto"]:popover-open')) return;

        event.preventDefault();
        onCloseRef.current();
      }
    };

    openedModals.push(dialog);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelInitialFocus();
      openedModals.splice(openedModals.indexOf(dialog), 1);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, dialogRef]);

  // Passive: React puts focus back where it was when a commit ends, which would
  // undo a focus moved by the cleanup of a layout effect
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!isOpen || !dialog) return;

    return () => {
      const { activeElement } = document;
      const previousElement = previousElementRef.current;
      const isFocusLost =
        activeElement === document.body || dialog.contains(activeElement);

      if (isFocusLost && previousElement instanceof HTMLElement) {
        previousElement.focus({ preventScroll: true });
      }
    };
  }, [isOpen, dialogRef]);
};
