import type { MaybeGetter } from '@intlayer/types/dictionary';

/**
 * Reads a locale-or-selector argument given as a value or as a function
 * returning it. Called inside a reactive scope, the reads the function makes
 * are tracked there.
 *
 * @param argument - The value, or a function returning it.
 * @returns The value.
 *
 * @example
 * readMaybeGetter(() => ({ variant: 'promo' })); // { variant: 'promo' }
 * readMaybeGetter('fr'); // 'fr'
 */
export const readMaybeGetter = <Value>(
  argument: MaybeGetter<Value> | undefined
): Value | undefined =>
  typeof argument === 'function'
    ? (argument as () => Value | undefined)()
    : argument;
