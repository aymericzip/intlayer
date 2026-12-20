'use client';

import { useServerInsertedHTML } from 'next/navigation.js';
import { type FC, useState } from 'react';
import {
  createDynamicDictionaryCollector,
  DynamicDictionaryCollectorContext,
  IntlayerProvider,
  type IntlayerProviderProps,
} from 'react-intlayer';

/**
 * Server-render variant of the client provider: records the
 * `importMode: 'dynamic'` chunks client components read, and streams them with
 * the HTML so the browser hydrates them without loading them again. Next.js
 * calls the callback before each HTML flush, so a chunk read in a streamed
 * boundary arrives ahead of the markup hydrating from it.
 *
 * Loaded lazily on the server only: its own module keeps `next/navigation`
 * out of the graph `next.config` evaluates, and the collector out of the
 * browser bundle.
 */
const DynamicDictionaryServerProvider: FC<IntlayerProviderProps> = ({
  children,
  ...props
}) => {
  const [collector] = useState(createDynamicDictionaryCollector);

  useServerInsertedHTML(() => {
    const script = collector.flushScript();

    return script ? (
      // oxlint-disable-next-line react/no-danger -- serialized by getTransferScript, which escapes `<`
      <script dangerouslySetInnerHTML={{ __html: script }} />
    ) : null;
  });

  return (
    <IntlayerProvider {...props}>
      {/* Mirrors the browser's children, whose first slot is
          `DynamicEntryLocale`, so `useId` values match on hydration */}
      {null}
      <DynamicDictionaryCollectorContext.Provider value={collector}>
        {children}
      </DynamicDictionaryCollectorContext.Provider>
    </IntlayerProvider>
  );
};

export default DynamicDictionaryServerProvider;
