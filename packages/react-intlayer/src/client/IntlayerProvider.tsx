'use client';

import { internationalization } from '@intlayer/config/built';
import { setIntlayerIdentifier } from '@intlayer/config/client';
import { localeResolver } from '@intlayer/core/localization';
import type {
  LocalesValues,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import react, {
  createContext,
  type FC,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AnalyticsProvider } from '../analytics/AnalyticsProvider';
import { EditorProvider } from '../editor/EditorProvider';
import { LiveContentTransfer } from './LiveContentTransfer';
import { getLocaleInStorage, setLocaleInStorage } from './useLocaleStorage';

// Resolved once at load, so React 18+ calls its own functions with no added
// cost. React 16/17 lack both: the locale then switches without deferring.

/** React's `useDeferredValue`, or the value as is before React 18. */
const useDeferredValue: <T>(value: T) => T =
  react.useDeferredValue ?? ((value) => value);

/** React's `startTransition`, or a direct call before React 18. */
const startTransition: (callback: () => void) => void =
  react.startTransition ?? ((callback) => callback());

type IntlayerValue = {
  locale: LocalesValues;
  setLocale: (newLocale: LocalesValues) => void;
  /**
   * Ambient variant applied to every dictionary read below the provider, the
   * same way `locale` is. Overridden per call by an explicit selector.
   */
  variant?: ProviderVariant;
  disableEditor?: boolean;
  isCookieEnabled?: boolean;
};

/**
 * Context that stores the current locale on the client side.
 */
export const IntlayerClientContext = createContext<IntlayerValue>({
  // Read on demand: only a tree rendered without a provider needs it
  get locale() {
    return getLocaleInStorage() ?? internationalization?.defaultLocale;
  },
  setLocale: () => null,
  isCookieEnabled: true,
});

/**
 * Hook that provides the current Intlayer client context.
 *
 * @returns The current Intlayer context values.
 */
export const useIntlayerContext = () => useContext(IntlayerClientContext) ?? {};

/**
 * Props for the IntlayerProvider component.
 */
export type IntlayerProviderProps = PropsWithChildren<{
  /**
   * The locale to use. If not provided, it will be detected from storage or configuration.
   */
  locale?: LocalesValues;
  /**
   * Ambient variant applied to every dictionary read below this provider — for
   * a dimension that is fixed for the whole session (tenant, school type, plan
   * tier…) and that therefore no component should have to pass by hand.
   *
   * Accepts three forms:
   * - `variant="school1"` — one named variant for every key
   * - `variant={['school1', 'default']}` — an ordered preference chain: the
   *   first variant the key actually declares wins
   * - `variant={{ key1: 'school1', key2: ['school1', 'default'], default: 'base' }}`
   *   — per dictionary key, with `default` covering every key not listed
   *
   * A plain object is always read as the per-key map. To pin a structured
   * variant globally, nest it: `variant={{ default: { id: 'prod_abc' } }}`.
   *
   * A call-site selector always wins: `useIntlayer('key', { variant: 'x' })`
   * replaces this default rather than extending it.
   */
  variant?: ProviderVariant;
  /**
   * The default locale to use as a fallback.
   */
  defaultLocale?: LocalesValues;
  /**
   * Function to set the locale.
   */
  setLocale?: (locale: LocalesValues) => void;
  /**
   * Whether to disable the editor.
   */
  disableEditor?: boolean;
  /**
   * Whether to enable cookies for storing the locale.
   */
  isCookieEnabled?: boolean;
}>;

/**
 * Provider that stores the current locale on the client side.
 *
 * This component is focused on content delivery without the editor features.
 *
 * @param props - The provider props.
 * @returns The provider component.
 */
export const IntlayerProviderContent: FC<IntlayerProviderProps> = ({
  locale: localeProp,
  defaultLocale: defaultLocaleProp,
  variant,
  children,
  setLocale: setLocaleProp,
  disableEditor,
  isCookieEnabled,
}) => {
  const { locales: availableLocales, defaultLocale: defaultLocaleConfig } =
    internationalization ?? {};

  // A router usually changes the prop through a sync update, which would
  // suspend on the new locale's dynamic dictionaries and hide the page behind
  // the Suspense fallback. Deferred, the new locale renders in the background
  // and the current UI stays until it is ready.
  const deferredLocaleProp = useDeferredValue(localeProp);

  // Storage is only read when no locale is passed, and only on mount
  const [currentLocale, setCurrentLocale] = useState<LocalesValues>(
    () =>
      localeProp ??
      getLocaleInStorage() ??
      defaultLocaleProp ??
      defaultLocaleConfig
  );
  const [adoptedLocaleProp, setAdoptedLocaleProp] =
    useState(deferredLocaleProp);

  // Adopt a new `locale` prop during render rather than in an effect: an
  // effect commits the whole subtree once with the stale locale, then renders
  // it again with the new one.
  if (deferredLocaleProp !== adoptedLocaleProp) {
    setAdoptedLocaleProp(deferredLocaleProp);

    if (deferredLocaleProp && deferredLocaleProp !== currentLocale) {
      setCurrentLocale(deferredLocaleProp);
    }
  }

  useEffect(() => {
    setIntlayerIdentifier();
  }, []);

  const setLocaleBase = useCallback(
    (newLocale: LocalesValues) => {
      if (currentLocale.toString() === newLocale.toString()) return;

      if (!availableLocales?.map(String).includes(newLocale)) {
        console.error(`Locale ${newLocale} is not available`);
        return;
      }

      setCurrentLocale(newLocale);
      setLocaleInStorage(newLocale, isCookieEnabled);
    },
    [currentLocale, availableLocales, isCookieEnabled]
  );

  const setLocale = useCallback(
    (newLocale: LocalesValues) =>
      startTransition(() => (setLocaleProp ?? setLocaleBase)(newLocale)),
    [setLocaleProp, setLocaleBase]
  );

  // Resolve based on currentLocale (the state), not the prop directly
  const resolvedLocale = localeResolver(currentLocale);

  // Stable value so a parent re-render does not re-render every consumer
  const contextValue = useMemo<IntlayerValue>(
    () => ({
      locale: resolvedLocale,
      setLocale,
      variant,
      disableEditor,
      isCookieEnabled,
    }),
    [resolvedLocale, setLocale, variant, disableEditor, isCookieEnabled]
  );

  return (
    <IntlayerClientContext.Provider value={contextValue}>
      {children}
    </IntlayerClientContext.Provider>
  );
};

/**
 * {@link IntlayerProvider} without the live content transfer, for a framework
 * integration sending the live content itself (Next.js).
 *
 * @param props - The provider props.
 */
export const IntlayerProviderBase: FC<IntlayerProviderProps> = ({
  children,
  ...props
}) => (
  <IntlayerProviderContent {...props}>
    {/* Build flags drop these, and their modules, when the feature is off */}
    {process.env.INTLAYER_EDITOR_ENABLED !== 'false' && <EditorProvider />}
    {process.env.INTLAYER_ANALYTICS_ENABLED !== 'false' && (
      <AnalyticsProvider />
    )}
    {children}
  </IntlayerProviderContent>
);

/**
 * Main provider for Intlayer in React applications.
 *
 * It includes the editor provider by default, allowing for live content editing
 * if configured.
 *
 * @param props - The provider props.
 * @returns The provider component with editor support.
 *
 * @example
 * ```tsx
 * import { IntlayerProvider } from 'react-intlayer';
 *
 * const App = () => (
 *   <IntlayerProvider>
 *     <MyComponent />
 *   </IntlayerProvider>
 * );
 * ```
 */
export const IntlayerProvider: FC<IntlayerProviderProps> = ({
  children,
  ...props
}) => (
  <IntlayerProviderBase {...props}>
    {process.env.INTLAYER_LIVE_SYNC !== 'false' ? (
      <LiveContentTransfer>{children}</LiveContentTransfer>
    ) : (
      children
    )}
  </IntlayerProviderBase>
);
