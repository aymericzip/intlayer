import type { MaybeGetter } from '@intlayer/types/dictionary';
import { type Readable, readable, toStore } from 'svelte/store';

/**
 * Store of a read hook's locale-or-selector argument. A function runs through
 * `toStore`, in a rune-tracked effect, so the store updates when the `$state`
 * it reads changes: `useIntlayer('hero', () => ({ variant }))` follows
 * `variant`. A returned object is copied, so `() => selectorState` tracks the
 * fields of a `$state` object too. A plain value is stored as is.
 *
 * @param localeOrSelector - The value, or a function returning it.
 * @returns A store of the current value.
 */
export const toCallArgumentStore = <Value>(
  localeOrSelector: MaybeGetter<Value> | undefined
): Readable<Value | undefined> =>
  typeof localeOrSelector === 'function'
    ? toStore(() => {
        const value = (localeOrSelector as () => Value | undefined)();

        // Reads every field inside the tracked effect
        return typeof value === 'object' && value !== null
          ? { ...value }
          : value;
      })
    : readable(localeOrSelector);
