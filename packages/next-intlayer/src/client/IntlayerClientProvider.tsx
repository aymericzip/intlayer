'use client';

import { type FC, lazy, useContext } from 'react';
import {
  IntlayerClientContext,
  IntlayerProvider,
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

/**
 * Points the async dynamic entry points (see `dynamicEntryLoader`) at the
 * current locale, so a prefetched route loads the chunks it will read.
 */
const DynamicEntryLocale: FC = () => {
  setDynamicEntryLocale(useContext(IntlayerClientContext)?.locale);

  return null;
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
 *
 * @param props - The provider props.
 * @returns The provider component.
 */
export const IntlayerClientProviderBase: FC<IntlayerProviderProps> = (props) =>
  // No Suspense boundary around the lazy server variant: the shell waits for
  // its module, so the transfer is registered before the first HTML flush
  DynamicDictionaryServerProvider &&
  process.env.INTLAYER_DYNAMIC_TRANSFER === 'true' ? (
    <DynamicDictionaryServerProvider {...props} />
  ) : (
    <IntlayerProvider {...props}>
      <DynamicEntryLocale />
      {props.children}
    </IntlayerProvider>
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
