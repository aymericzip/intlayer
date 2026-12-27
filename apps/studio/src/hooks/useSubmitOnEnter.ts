import { useEffect, useRef } from 'react';

/** Elements with their own Enter behavior, and the dialogs opened on top. */
const ENTER_HANDLING_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'summary',
  '[contenteditable="true"]',
  '[role="dialog"]',
].join(',');

/**
 * Calls `onSubmit` when Enter is pressed anywhere on the page, except on an
 * element that already does something of it.
 */
export const useSubmitOnEnter = (onSubmit: () => void, isEnabled = true) => {
  const onSubmitRef = useRef(onSubmit);

  useEffect(() => {
    onSubmitRef.current = onSubmit;
  }, [onSubmit]);

  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const hasModifier =
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey;

      // `repeat`: the Enter press that led here must not submit
      if (
        event.key !== 'Enter' ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        hasModifier
      )
        return;

      if (
        event.target instanceof Element &&
        event.target.closest(ENTER_HANDLING_SELECTOR)
      )
        return;

      event.preventDefault();
      onSubmitRef.current();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEnabled]);
};
