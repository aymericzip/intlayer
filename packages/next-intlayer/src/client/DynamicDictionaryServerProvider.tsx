'use client';

import { useServerInsertedHTML } from 'next/navigation.js';
import { type FC, useState } from 'react';
import {
  createDynamicDictionaryCollector,
  type DynamicDictionaryCollector,
  DynamicDictionaryCollectorContext,
  IntlayerProviderBase,
  type IntlayerProviderProps,
} from 'react-intlayer';

/**
 * Collector of one render. The browser reads the streamed dynamic chunks
 * through the async entry points only: without them, only live content is
 * recorded.
 */
const createCollector = (): DynamicDictionaryCollector => {
  const collector = createDynamicDictionaryCollector();

  return process.env.INTLAYER_DYNAMIC_TRANSFER === 'true'
    ? collector
    : { ...collector, record: (_cacheKey, dictionary) => dictionary };
};

/**
 * Server-render variant of the client provider: records the
 * `importMode: 'dynamic'` chunks and the live content (`intlayer live`)
 * client components read, and streams them with the HTML so the browser
 * hydrates them without loading them again. Next.js calls the callback
 * before each HTML flush, so what a streamed boundary read arrives ahead of
 * the markup hydrating from it.
 *
 * Loaded lazily on the server only: its own module keeps `next/navigation`
 * out of the graph `next.config` evaluates, and the collector out of the
 * browser bundle.
 */
const DynamicDictionaryServerProvider: FC<IntlayerProviderProps> = ({
  children,
  ...props
}) => {
  const [collector] = useState(createCollector);

  useServerInsertedHTML(() => {
    const script = collector.flushScript();

    return script ? (
      // oxlint-disable-next-line react/no-danger -- serialized by getTransferScript and getLiveTransferScript, which escape `<`
      <script dangerouslySetInnerHTML={{ __html: script }} />
    ) : null;
  });

  return (
    <IntlayerProviderBase {...props}>
      {/* Mirrors the browser's children, whose first slot is
          `DynamicEntryLocale`, so `useId` values match on hydration */}
      {null}
      <DynamicDictionaryCollectorContext.Provider value={collector}>
        {children}
      </DynamicDictionaryCollectorContext.Provider>
    </IntlayerProviderBase>
  );
};

export default DynamicDictionaryServerProvider;
