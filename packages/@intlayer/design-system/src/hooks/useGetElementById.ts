'use client';

import { useClientValue } from './useClientValue';

/** The element with this id: `undefined` on the server, `null` if missing. */
export const useGetElementById = (id: string) =>
  useClientValue<HTMLElement | undefined | null>(
    () => document.getElementById(id),
    undefined
  );
