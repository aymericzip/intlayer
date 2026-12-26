'use client';

import { useSession } from '@api/index';
import { useMemo } from 'react';
import { type DictionaryAccess, getDictionaryAccess } from './dictionaryAccess';

/** What the signed-in member can do with the dictionaries of the project. */
export const useDictionaryAccess = (): DictionaryAccess => {
  const { session } = useSession();

  return useMemo(() => getDictionaryAccess(session), [session]);
};
