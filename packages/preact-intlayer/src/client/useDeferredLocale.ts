import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { warmDynamicLocale } from './warmDynamicLocale';

/**
 * The locale to render: `locale`, or the previous one while the mounted
 * dynamic dictionaries load for the new one.
 *
 * Preact has no transitions: rendering a locale whose chunks are missing
 * suspends, and the nearest boundary replaces the page with its fallback,
 * losing the scroll position. React defers the locale with `useDeferredValue`.
 *
 * @param locale - The requested locale.
 */
export const useDeferredLocale = (locale: LocalesValues): LocalesValues => {
  const renderedLocaleRef = useRef(locale);
  const [settledLoad, setSettledLoad] = useState<Promise<void>>();

  const pendingLoad = useMemo(
    () =>
      renderedLocaleRef.current === locale
        ? undefined
        : warmDynamicLocale(String(locale)),
    [locale]
  );

  // Without a load (static dictionaries, chunks in memory), the new locale
  // renders at once
  if (!pendingLoad || pendingLoad === settledLoad) {
    // oxlint-disable-next-line react/refs -- Preact renders synchronously: a render is never discarded
    renderedLocaleRef.current = locale;
  }

  // The load of a locale switched away meanwhile matches no later render
  useEffect(() => {
    void pendingLoad?.then(() => setSettledLoad(pendingLoad));
  }, [pendingLoad]);

  // oxlint-disable-next-line react/refs -- Preact renders synchronously: a render is never discarded
  return renderedLocaleRef.current;
};
