'use client';

import {
  isLiveContentEnabled,
  isServerEnvironment,
  LIVE_TRANSFER_ELEMENT_ID,
  readPendingLiveTransfer,
  serializeLiveTransfer,
} from '@intlayer/core/live';
import { type FC, type PropsWithChildren, useContext, useState } from 'react';
import { useSyncExternalStoreCompat } from '../useSyncExternalStoreCompat';
import { DynamicDictionaryCollectorContext } from './dynamicDictionaryCollectorContext';
import {
  createDynamicDictionaryCollector,
  type DynamicDictionaryCollector,
} from './dynamicDictionaryTransfer';

const subscribeToNothing = () => () => undefined;
const isHydrated = () => true;
const isNotHydrated = () => false;

/** Only live content is sent: dynamic chunks load on their own here. */
const createCollector = (): DynamicDictionaryCollector | undefined =>
  isServerEnvironment()
    ? {
        ...createDynamicDictionaryCollector(),
        record: (_cacheKey, dictionary) => dictionary,
      }
    : undefined;

/**
 * Data block holding the live content its siblings rendered before it. The
 * browser reads it before hydrating them, then removes it.
 */
const LiveTransferData: FC = () => {
  const collector = useContext(DynamicDictionaryCollectorContext);
  const isConsumed = useSyncExternalStoreCompat(
    subscribeToNothing,
    isHydrated,
    isNotHydrated
  );

  // Read before it is removed: a Suspense boundary (the route of TanStack Start)
  // hydrates after this component
  if (process.env.INTLAYER_LIVE_SYNC !== 'false' && !isServerEnvironment()) {
    readPendingLiveTransfer();
  }

  // React Native has no `<script>` element, and no server render to read
  const hasNoElements =
    !isServerEnvironment() && typeof document === 'undefined';

  if (isConsumed || hasNoElements) return null;

  const record = collector?.live?.close();

  return (
    <script
      type="application/json"
      id={LIVE_TRANSFER_ELEMENT_ID}
      suppressHydrationWarning
      // oxlint-disable-next-line react/no-danger -- serializeLiveTransfer escapes `<`
      dangerouslySetInnerHTML={{
        __html: record ? serializeLiveTransfer(record) : '',
      }}
    />
  );
};

/**
 * Lets the server render the live content (`intlayer live`) and sends it with
 * the HTML, so the browser hydrates the same. Needs no framework hook: used
 * wherever React renders on a server (TanStack Start, React Router, Astro).
 * What a streamed Suspense boundary reads first, after the data block, comes
 * from the build.
 */
export const LiveContentTransfer: FC<PropsWithChildren> = ({ children }) => {
  const [collector] = useState(createCollector);

  // Read from the configuration on both sides: an unbundled server has no
  // build-time flag, and must render the elements the browser expects
  if (!isLiveContentEnabled()) return <>{children}</>;

  return (
    <DynamicDictionaryCollectorContext.Provider value={collector}>
      {children}
      <LiveTransferData />
    </DynamicDictionaryCollectorContext.Provider>
  );
};
