import type { MouseEvent } from 'react';

/** Frames to wait for the panel, which refuses the focus until it is visible. */
const MAX_FOCUS_ATTEMPTS = 10;

/**
 * Click handler of a `DropDown.Trigger`: opens its panel by focusing the
 * trigger, then moves the focus to the search field when the panel has one.
 */
export const focusSelectorSearch = ({
  currentTarget: trigger,
}: MouseEvent<HTMLElement>) => {
  trigger.focus();

  const panel = document.getElementById(
    trigger.getAttribute('aria-controls') ?? ''
  );
  const searchInput = panel?.querySelector<HTMLInputElement>(
    'input[type="search"]'
  );

  if (!searchInput) return;

  const focusSearchInput = (remainingAttempts: number) => {
    // The focus reached the field, or the user moved it elsewhere
    if (document.activeElement !== trigger) return;

    searchInput.focus();

    if (remainingAttempts > 1) {
      requestAnimationFrame(() => focusSearchInput(remainingAttempts - 1));
    }
  };

  focusSearchInput(MAX_FOCUS_ATTEMPTS);
};
