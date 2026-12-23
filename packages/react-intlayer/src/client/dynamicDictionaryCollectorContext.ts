'use client';

import { createContext } from 'react';
import type { DynamicDictionaryCollector } from './dynamicDictionaryTransfer';

/**
 * Collector of the current server render, provided by a framework integration
 * (Next.js) or, with live sync, by `IntlayerProvider`. Absent in the browser,
 * so the readers record nothing.
 */
export const DynamicDictionaryCollectorContext = createContext<
  DynamicDictionaryCollector | undefined
>(undefined);
