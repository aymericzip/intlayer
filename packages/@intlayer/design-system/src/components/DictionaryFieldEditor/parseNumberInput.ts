/**
 * Number typed in an input, or `undefined` when it is blank or not a number:
 * `Number('')` is `0`, which would silently replace a cleared value.
 */
export const parseNumberInput = (value: unknown): number | undefined => {
  if (typeof value === 'number') return Number.isNaN(value) ? undefined : value;
  if (typeof value !== 'string' || value.trim() === '') return undefined;

  const parsedValue = Number(value);

  return Number.isNaN(parsedValue) ? undefined : parsedValue;
};
