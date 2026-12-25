import type { MouseEvent } from 'react';

/** Frames to wait for the panel, which refuses the focus until it is visible. */
const MAX_FOCUS_ATTEMPTS = 10;

/**
 * Click handler of a `DropDown.Trigger`: opens its panel by focusing the
 * trigger, then moves the focus to the search field, or to the first row when the
 * panel has no search, so that the arrow keys work.
 */
export const focusSelectorMenu = ({
  currentTarget: trigger,
}: MouseEvent<HTMLElement>) => {
  trigger.focus();

  const panel = document.getElementById(
    trigger.getAttribute('aria-controls') ?? ''
  );
  const firstControl =
    panel?.querySelector<HTMLElement>('input[type="search"]') ??
    panel?.querySelector<HTMLElement>('button');

  if (!firstControl) return;

  const focusFirstControl = (remainingAttempts: number) => {
    // The focus reached the panel, or the user moved it elsewhere
    if (document.activeElement !== trigger) return;

    firstControl.focus();

    if (remainingAttempts > 1) {
      requestAnimationFrame(() => focusFirstControl(remainingAttempts - 1));
    }
  };

  focusFirstControl(MAX_FOCUS_ATTEMPTS);
};
