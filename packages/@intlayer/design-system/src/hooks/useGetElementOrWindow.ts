'use client';

import { useClientValue } from './useClientValue';

/** The given container, or the document body, unknown to the server. */
export const useGetElementOrWindow = (
  container?: HTMLElement
): HTMLElement | undefined => {
  const body = useClientValue<HTMLElement | undefined>(
    () => document.body,
    undefined
  );

  return container ?? body;
};
