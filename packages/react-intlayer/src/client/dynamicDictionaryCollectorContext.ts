'use client';

import { createContext } from 'react';
import type { DynamicDictionaryCollector } from './dynamicDictionaryTransfer';

/**
 * Collector of the current server render, provided by a framework integration
 * (Next.js) around the application. Absent in the browser and elsewhere, so
 * the readers record nothing.
 */
export const DynamicDictionaryCollectorContext = createContext<
  DynamicDictionaryCollector | undefined
>(undefined);
