'use client';

import {
  decideFlagValues,
  EMPTY_FLAG_CONTEXT,
  getDecidedHydrationFlags,
  getFlagStore,
} from '@intlayer/core/flags';
import type { FlagRegistryValues } from '@intlayer/types/module_augmentation';
import { useCallback, useContext } from 'react';
import { DynamicDictionaryCollectorContext } from '../client/dynamicDictionaryCollectorContext';

/**
 * Flag values rendered on the server and while hydrating. With live sync, the
 * server renders the live values and sends them with the HTML; else, those of
 * the build. Both sides decide the rules without a visitor, so they render
 * alike.
 */
export const useServerFlagValues = (): (() => FlagRegistryValues) => {
  const collector = useContext(DynamicDictionaryCollectorContext);

  return useCallback(() => {
    // The browser hydrates with these values, even if newer ones arrive
    const values = collector?.live?.resolveFlags(getFlagStore().getValues());

    return values
      ? (decideFlagValues(values, EMPTY_FLAG_CONTEXT) as FlagRegistryValues)
      : getDecidedHydrationFlags();
  }, [collector]);
};
