'use client';

import { setRenderedLiveStateTag } from '@intlayer/core/live';
import {
  type FC,
  lazy,
  Suspense,
  useContext,
  useSyncExternalStore,
} from 'react';
import {
  IntlayerClientContext,
  IntlayerProviderBase,
  type IntlayerProviderProps,
  setDynamicEntryLocale,
} from 'react-intlayer';

/**
 * @deprecated Use `IntlayerProviderProps` from `next-intlayer/server` instead.
 */
export type IntlayerClientProviderProps = IntlayerProviderProps;

/**
 * Server render only. Next.js replaces `typeof window` at compile time, so the
 * browser bundle drops this `import()` instead of emitting a chunk for it.
 */
const DynamicDictionaryServerProvider =
  typeof window === 'undefined'
    ? lazy(() => import('./DynamicDictionaryServerProvider'))
    : undefined;

/** Browser only, when live sync is on (`withIntlayer` sets the flag). */
const LiveRouterRefresh =
  typeof window !== 'undefined' && process.env.INTLAYER_LIVE_SYNC === 'true'
    ? lazy(() => import('./LiveRouterRefresh'))
    : undefined;

const subscribeToNothing = () => () => undefined;

/**
 * Mounts {@link LiveRouterRefresh} once hydrated: the server rendered nothing
 * at its place, so hydrating its Suspense boundary would mismatch.
 */
const LiveRouterRefreshAfterHydration: FC = () => {
  // `false` while hydrating, then `true`
  const isHydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  );

  return isHydrated && LiveRouterRefresh ? (
    <Suspense fallback={null}>
      <LiveRouterRefresh />
    </Suspense>
  ) : null;
};

/**
 * Points the async dynamic entry points (see `dynamicEntryLoader`) at the
 * current locale, so a prefetched route loads the chunks it will read.
 */
const DynamicEntryLocale: FC = () => {
  setDynamicEntryLocale(useContext(IntlayerClientContext)?.locale);

  return LiveRouterRefresh ? <LiveRouterRefreshAfterHydration /> : null;
};

/**
 * Client boundary mounted by the unified `IntlayerProvider`.
 *
 * Wraps the `IntlayerProvider` from `react-intlayer` so that client components
 * rendered below a Next.js App Router server component receive the locale and
 * the ambient variant through context.
 *
 * When `withIntlayer` made the dynamic entry points async, the server render
 * also streams with the HTML the `importMode: 'dynamic'` chunks client
 * components read, so the browser hydrates them without loading them again.
 * With live sync, it streams the live content they read, for the same reason.
 *
 * @param props - The provider props.
 * @returns The provider component.
 */
export const IntlayerClientProviderBase: FC<IntlayerProviderProps> = (props) =>
  // No Suspense boundary around the lazy server variant: the shell waits for
  // its module, so the transfer is registered before the first HTML flush
  DynamicDictionaryServerProvider &&
  (process.env.INTLAYER_DYNAMIC_TRANSFER === 'true' ||
    process.env.INTLAYER_LIVE_SYNC === 'true') ? (
    <DynamicDictionaryServerProvider {...props} />
  ) : (
    <IntlayerProviderBase {...props}>
      <DynamicEntryLocale />
      {props.children}
    </IntlayerProviderBase>
  );

/**
 * @deprecated Use `IntlayerProvider` from `next-intlayer/server` instead
 *
 * Mount `IntlayerProvider` once in the locale layout seeds both server and client contexts
 *
 * ```tsx
 * import { IntlayerProvider } from 'next-intlayer';
 *
 * const LocaleLayout = async ({ children, params }) => {
 *   const { locale } = await params;
 *
 *   return <IntlayerProvider locale={locale}>{children}</IntlayerProvider>;
 * };
 * ```
 */
export const IntlayerClientProvider = IntlayerClientProviderBase;

/**
 * Tells the browser which `intlayer live` state the Server Components
 * rendered with (`''`: none yet), so `LiveRouterRefresh` refreshes them when
 * it is outdated. Rendered by the server `IntlayerProvider`.
 */
export const LiveRenderedStateTag: FC<{ tag: string }> = ({ tag }) => {
  // Constant gate: dropped from the bundle when live sync is off
  if (
    process.env.INTLAYER_LIVE_SYNC === 'true' &&
    typeof window !== 'undefined'
  ) {
    setRenderedLiveStateTag(tag);
  }

  return null;
};
