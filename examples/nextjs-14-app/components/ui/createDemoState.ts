import { useBrowserValue } from './useBrowserValue';

/**
 * The App Router remounts the page when [locale] changes. Keep each control's
 * value in this tab until reload. Server renders always see the initial value.
 * Repeated controls, such as the Demo / Code tabs, use the card id as a key.
 */
export const createDemoState = <Value extends string | number | boolean>() => {
  const values = new Map<string, Value>();
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const useDemoState = (initialValue: Value, key = '') => {
    const read = () => values.get(key) ?? initialValue;
    const value = useBrowserValue(read, initialValue, subscribe);

    const setValue = (next: Value | ((previous: Value) => Value)) => {
      values.set(key, typeof next === 'function' ? next(read()) : next);
      for (const listener of listeners) listener();
    };

    return [value, setValue] as const;
  };

  return useDemoState;
};
