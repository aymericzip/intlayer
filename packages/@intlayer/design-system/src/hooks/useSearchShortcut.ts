'use client';

import { type RefObject, useEffect } from 'react';

/** Mounted search inputs, in mount order. The last one owns the shortcut. */
const mountedSearchInputs: RefObject<HTMLInputElement | null>[] = [];

/** Whether the event is the browser "find" shortcut (Ctrl+F / Cmd+F). */
export const isFindShortcut = (event: KeyboardEvent): boolean =>
  (event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key.toLowerCase() === 'f';

/**
 * Focuses and selects the given search input on Ctrl+F (Windows/Linux) or
 * Cmd+F (macOS), replacing the browser find. When several inputs are mounted
 * (e.g. a modal over a page), only the most recently mounted one reacts.
 * Without any mounted input, the browser find stays untouched.
 */
export const useSearchShortcut = (
  inputRef: RefObject<HTMLInputElement | null>,
  enabled = true
): void => {
  useEffect(() => {
    if (!enabled) return;

    mountedSearchInputs.push(inputRef);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isFindShortcut(event)) return;
      if (mountedSearchInputs[mountedSearchInputs.length - 1] !== inputRef)
        return;

      const input = inputRef.current;
      if (!input?.isConnected || input.disabled) return;

      event.preventDefault();
      input.focus();
      input.select();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      const index = mountedSearchInputs.lastIndexOf(inputRef);
      if (index !== -1) mountedSearchInputs.splice(index, 1);
    };
  }, [inputRef, enabled]);
};
