'use client';

import { type Dispatch, type SetStateAction, useState } from 'react';

/**
 * Local state that restarts from `source` each time `source` changes. The
 * state is replaced while rendering, so the outdated value is never displayed.
 *
 * @param source - Value to follow. The state is kept when it is `undefined`.
 * @param fallback - Initial value when `source` is `undefined`.
 *
 * @example
 * const [selected, setSelected] = useSyncedState(props.value, defaultValue);
 */
export const useSyncedState = <TValue>(
  source: TValue | undefined,
  fallback: TValue
): [TValue, Dispatch<SetStateAction<TValue>>] => {
  const [value, setValue] = useState<TValue>(() =>
    source === undefined ? fallback : source
  );
  const [syncedSource, setSyncedSource] = useState(() => source);

  if (!Object.is(source, syncedSource)) {
    setSyncedSource(() => source);
    if (source !== undefined) setValue(() => source);
  }

  return [value, setValue];
};
