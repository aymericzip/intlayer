import type { FormEvent } from 'react';

/**
 * Turns each run of spaces into a dash: `home page` becomes `home-page`.
 *
 * @param value - Text typed as a key or an identifier.
 */
export const replaceSpaces = (value: string): string =>
  value.replace(/\s+/g, '-');

/**
 * `onInput` handler of a key field: spaces become dashes as the user types or
 * pastes. It runs before `onChange`, which reads the replaced value, and keeps
 * the caret in place.
 */
export const replaceSpacesOnInput = (event: FormEvent<HTMLInputElement>) => {
  const input = event.currentTarget;
  const { value, selectionStart } = input;
  const replacedValue = replaceSpaces(value);

  if (replacedValue === value) return;

  const caret = replaceSpaces(
    value.slice(0, selectionStart ?? value.length)
  ).length;

  input.value = replacedValue;
  input.setSelectionRange(caret, caret);
};
