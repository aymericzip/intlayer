import { internationalization } from '@intlayer/config/built';
import { setIntlayerIdentifier } from '@intlayer/config/client';
import type { LiveTransferCollector } from '@intlayer/core/live';
import { localeResolver } from '@intlayer/core/localization';
import type {
  LocalesValues,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import {
  type Component,
  createContext,
  createMemo,
  type ParentProps,
  untrack,
  useContext,
} from 'solid-js';
import { LazyAnalyticsProvider, LazyEditorProvider } from '../lazyComponents';
import { LoadingBoundary } from '../LoadingBoundary';
import {
  createWritableMemo,
  getContextProvider,
  onMounted,
  runInTransition,
} from '../solidCompat';
import { createServerLiveTransfer } from './createServerLiveTransfer';
import { getLocaleInStorage, setLocaleInStorage } from './useLocaleStorage';

export type IntlayerValue = {
  locale: () => LocalesValues;
  setLocale: (newLocale: LocalesValues) => void;
  /**
   * Ambient variant applied to every dictionary read below the provider, the
   * same way `locale` is. Read through an accessor so a variant changing at
   * runtime re-runs the memos that depend on it.
   */
  variant?: () => ProviderVariant | undefined;
  disableEditor?: boolean;
  isCookieEnabled?: boolean;
  /** Live content of the current server render (`intlayer live`). */
  liveTransferCollector?: LiveTransferCollector;
};

/**
 * Context that store the current locale on the client side
 */
export const IntlayerClientContext = createContext<IntlayerValue>({
  locale: () => getLocaleInStorage() ?? internationalization?.defaultLocale,
  setLocale: () => null,
});

const IntlayerClientContextProvider = getContextProvider(IntlayerClientContext);

/**
 * Hook that provides the current locale
 */
export const useIntlayerContext = (): IntlayerValue =>
  useContext(IntlayerClientContext);

export type IntlayerProviderProps = ParentProps<{
  locale?: LocalesValues;
  defaultLocale?: LocalesValues;
  /**
   * Ambient variant applied to every dictionary read below this provider — for
   * a dimension that is fixed for the whole session (tenant, school type, plan
   * tier…) and that therefore no component should have to pass by hand.
   *
   * Accepts three forms:
   * - `variant="school1"` — one named variant for every key
   * - `variant={['school1', 'default']}` — an ordered preference chain: the
   *   first variant the key actually declares wins
   * - `variant={{ key1: 'school1', default: 'base' }}` — per dictionary key,
   *   with `default` covering every key not listed
   *
   * A plain object is always read as the per-key map. To pin a structured
   * variant globally, nest it: `variant={{ default: { id: 'prod_abc' } }}`.
   *
   * A call-site selector always wins.
   */
  variant?: ProviderVariant;
  setLocale?: (locale: LocalesValues) => void;
  isCookieEnabled?: boolean;
}>;

/**
 * Provider that store the current locale on the client side
 */
export const IntlayerProviderContent: Component<IntlayerProviderProps> = (
  props
) => {
  const { defaultLocale: defaultLocaleConfig, locales: availableLocales } =
    internationalization ?? {};

  // Storage is only read when no locale is passed. Read once on purpose.
  const defaultLocale = untrack(
    () =>
      props.locale ??
      getLocaleInStorage() ??
      props.defaultLocale ??
      defaultLocaleConfig
  );

  // Follows the `locale` prop, and `setLocale` overrides it in between. It is
  // recomputed in the same propagation as the render effects, so nothing
  // renders against the previous locale first.
  const [currentLocale, setCurrentLocale] = createWritableMemo<LocalesValues>(
    (previousLocale) => props.locale || previousLocale || defaultLocale
  );

  const setLocaleBase = (newLocale: LocalesValues) => {
    if (currentLocale().toString() === newLocale.toString()) return;

    if (!availableLocales?.map(String).includes(newLocale)) {
      console.error(`Locale ${newLocale} is not available`);
      return;
    }

    // A transition keeps the current content on screen while dynamic
    // dictionaries of the new locale load, rather than showing the loading
    // boundary fallback — the same way a router navigation does.
    runInTransition(() => setCurrentLocale(newLocale));
    setLocaleInStorage(newLocale, props.isCookieEnabled); // Optionally set cookie for persistence
  };

  const setLocale = props.setLocale ?? setLocaleBase;

  // Use createMemo for derived reactive values
  const locale = createMemo(() => localeResolver(currentLocale()));

  const liveTransferCollector = createServerLiveTransfer();

  onMounted(() => {
    setIntlayerIdentifier();
  });

  return (
    <IntlayerClientContextProvider
      value={{
        locale,
        setLocale,
        // Kept as an accessor so reading it stays reactive to the prop.
        variant: () => props.variant,
        // A getter, for the same reason
        get isCookieEnabled() {
          return props.isCookieEnabled;
        },
        liveTransferCollector,
      }}
    >
      {props.children}
    </IntlayerClientContextProvider>
  );
};

/**
 * Main provider for Intlayer in Solid applications.
 *
 * It provides the Intlayer context to your application, allowing the use
 * of hooks like `useIntlayer` and `useLocale`.
 *
 * @param props - The provider props.
 * @returns The provider component.
 *
 * @example
 * ```tsx
 * import { IntlayerProvider } from 'solid-intlayer';
 *
 * const App = () => (
 *   <IntlayerProvider>
 *     <MyComponent />
 *   </IntlayerProvider>
 * );
 * ```
 */
export const IntlayerProvider: Component<IntlayerProviderProps> = (props) => (
  <IntlayerProviderContent {...props}>
    {process.env.INTLAYER_EDITOR_ENABLED !== 'false' && LazyEditorProvider && (
      <LoadingBoundary>
        <LazyEditorProvider />
      </LoadingBoundary>
    )}
    {process.env.INTLAYER_ANALYTICS_ENABLED !== 'false' &&
      LazyAnalyticsProvider && (
        <LoadingBoundary>
          <LazyAnalyticsProvider />
        </LoadingBoundary>
      )}
    {props.children}
  </IntlayerProviderContent>
);
