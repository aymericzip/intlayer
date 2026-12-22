import type { FlagContext, FlagDevice, FlagValue } from '@intlayer/types/flag';
import { resolveInterpreterLocale } from '../interpreter/resolveInterpreterLocale';
import { getCookie } from '../utils/getCookie';

/** Cookie holding the anonymous visitor id, read by the server and the browser. */
export const FLAG_VISITOR_COOKIE_NAME = 'INTLAYER_VISITOR';

/** Query parameter forcing flag values for QA: `?intlayer_force=key:value,…`. */
export const FLAG_FORCE_QUERY_PARAMETER = 'intlayer_force';

/** Lifetime of the visitor cookie: 400 days, the most browsers keep. */
const VISITOR_COOKIE_MAX_AGE_SECONDS = 400 * 24 * 60 * 60;

/** Session storage key keeping the forced values across the pages of a visit. */
const FORCED_VALUES_STORAGE_KEY = '__intlayer_flag_force__';

/** Resolves the visitor of the current request (server adapters). */
export type FlagContextResolver = () => FlagContext | undefined;

let contextResolver: FlagContextResolver | undefined;
let browserVisitorId: string | undefined;
let browserDevice: FlagDevice | undefined;
let browserForcedValues: Record<string, FlagValue> | undefined;
/** JSON of `browserForcedValues`, to keep its identity when unchanged. */
let browserForcedValuesSerialized: string | undefined;
/** Query string `browserForcedValues` was read for. */
let browserForcedValuesSearch: string | undefined;

/**
 * Sets how the server finds the visitor of the current request, typically
 * from an `AsyncLocalStorage`. Without it, server reads get an empty context:
 * rollouts and experiments are skipped.
 *
 * @param resolver - Returns the context of the current request.
 */
export const setFlagContextResolver = (
  resolver: FlagContextResolver | undefined
): void => {
  contextResolver = resolver;
};

/**
 * Creates a random anonymous id.
 */
const createVisitorId = (): string => {
  const cryptoObject = globalThis.crypto as Crypto | undefined;

  if (cryptoObject?.randomUUID) return cryptoObject.randomUUID();

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
};

/**
 * Anonymous id of the visitor in the browser: the `INTLAYER_VISITOR` cookie,
 * created on first read. Kept for the page lifetime once read.
 */
export const getBrowserVisitorId = (): string | undefined => {
  if (typeof document === 'undefined') return undefined;
  if (browserVisitorId) return browserVisitorId;

  const cookieVisitorId = getCookie(FLAG_VISITOR_COOKIE_NAME);

  if (cookieVisitorId) {
    browserVisitorId = cookieVisitorId;
    return browserVisitorId;
  }

  browserVisitorId = createVisitorId();

  try {
    document.cookie = `${FLAG_VISITOR_COOKIE_NAME}=${encodeURIComponent(
      browserVisitorId
    )}; Path=/; Max-Age=${VISITOR_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
  } catch {
    // Cookies blocked: the id lasts for this page only
  }

  return browserVisitorId;
};

/**
 * Device class of a user agent and viewport width.
 *
 * @param userAgent - `navigator.userAgent` or the `User-Agent` header.
 * @param viewportWidth - Width in CSS pixels, when known.
 */
export const getFlagDevice = (
  userAgent: string,
  viewportWidth?: number
): FlagDevice => {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(userAgent)) {
    return 'tablet';
  }

  if (/Mobi|iPhone|iPod|Android|IEMobile|Opera Mini/i.test(userAgent)) {
    return 'mobile';
  }

  if (viewportWidth !== undefined && viewportWidth < 768) return 'mobile';

  return 'desktop';
};

/**
 * Values forced by `?intlayer_force=key:value,key2:true`. `true` and `false`
 * are read as booleans, anything else as a string.
 *
 * @param search - Query string of the URL.
 */
export const parseForcedFlagValues = (
  search: string
): Record<string, FlagValue> | undefined => {
  const forcedParameter = new URLSearchParams(search).get(
    FLAG_FORCE_QUERY_PARAMETER
  );

  if (!forcedParameter) return undefined;

  const forcedValues: Record<string, FlagValue> = {};

  for (const pair of forcedParameter.split(',')) {
    const separatorIndex = pair.indexOf(':');

    if (separatorIndex <= 0) continue;

    const key = pair.slice(0, separatorIndex).trim();
    const rawValue = pair.slice(separatorIndex + 1).trim();

    forcedValues[key] =
      rawValue === 'true' ? true : rawValue === 'false' ? false : rawValue;
  }

  return forcedValues;
};

/** Forced values of the visit kept in session storage, if readable. */
const readStoredForcedValues = (): string | null => {
  try {
    return window.sessionStorage.getItem(FORCED_VALUES_STORAGE_KEY);
  } catch {
    return null;
  }
};

/**
 * Keeps `forcedValues` as the forced values of the page. The previous object
 * stays when the values are the same: decision caches compare identities.
 */
const keepBrowserForcedValues = (
  forcedValues: Record<string, FlagValue>,
  serializedForcedValues: string
): Record<string, FlagValue> => {
  if (
    !browserForcedValues ||
    serializedForcedValues !== browserForcedValuesSerialized
  ) {
    browserForcedValues = forcedValues;
    browserForcedValuesSerialized = serializedForcedValues;
  }

  return browserForcedValues;
};

/**
 * Forced values of the visit: those of `?intlayer_force=`, saved in session
 * storage for the next pages, else those saved by an earlier page. Read again
 * whenever the query changes, so a read made while a router hides the query
 * does not settle the visit. Nuxt does, on a pre-rendered page: it hydrates on
 * the path without the query, then restores the URL. Calling this before the
 * router starts saves the values in time. `undefined` outside a browser.
 */
export const getBrowserForcedFlagValues = ():
  | Record<string, FlagValue>
  | undefined => {
  if (typeof window === 'undefined') return undefined;

  const search = window.location?.search ?? '';

  if (browserForcedValues && search === browserForcedValuesSearch) {
    return browserForcedValues;
  }

  browserForcedValuesSearch = search;

  const urlForcedValues = parseForcedFlagValues(search);

  if (urlForcedValues) {
    const serializedForcedValues = JSON.stringify(urlForcedValues);

    try {
      window.sessionStorage.setItem(
        FORCED_VALUES_STORAGE_KEY,
        serializedForcedValues
      );
    } catch {
      // Storage blocked: the values last for this page only
    }

    return keepBrowserForcedValues(urlForcedValues, serializedForcedValues);
  }

  const storedValues = readStoredForcedValues();

  if (storedValues) {
    try {
      return keepBrowserForcedValues(
        JSON.parse(storedValues) as Record<string, FlagValue>,
        storedValues
      );
    } catch {
      // Unreadable entry: same as none
    }
  }

  // Nothing saved: values found earlier on this page, else none
  browserForcedValues ??= {};

  return browserForcedValues;
};

/**
 * Visitor the browser decides flags for: visitor id, locale of the page,
 * pathname, device and forced values.
 */
const getBrowserFlagContext = (knownLocale?: string): FlagContext => {
  browserDevice ??= getFlagDevice(navigator.userAgent ?? '', window.innerWidth);

  const forcedValues = getBrowserForcedFlagValues();

  return {
    visitorId: getBrowserVisitorId(),
    // The locale the dictionaries are read in (storage, else default)
    locale: knownLocale ?? (resolveInterpreterLocale() as string),
    url: window.location.pathname,
    device: browserDevice,
    forced:
      forcedValues && Object.keys(forcedValues).length > 0
        ? forcedValues
        : undefined,
  };
};

/** Context of a read without any visitor (build, script, hydration). */
export const EMPTY_FLAG_CONTEXT: FlagContext = Object.freeze({});

/**
 * Visitor the current read is decided for: the request on the server (see
 * `setFlagContextResolver`), the page in the browser.
 *
 * @param overrides - Fields the caller knows better (the provider locale).
 */
export const getFlagContext = (overrides?: FlagContext): FlagContext => {
  const baseContext =
    typeof window === 'undefined' || typeof document === 'undefined'
      ? (contextResolver?.() ?? EMPTY_FLAG_CONTEXT)
      : getBrowserFlagContext(overrides?.locale);

  if (!overrides) return baseContext;

  let mergedContext: FlagContext | undefined;

  for (const field in overrides) {
    const value = overrides[field as keyof FlagContext];

    if (value === undefined) continue;

    mergedContext ??= { ...baseContext };
    (mergedContext as Record<string, unknown>)[field] = value;
  }

  return mergedContext ?? baseContext;
};

/** Serialized forced values, by identity: the browser keeps one object. */
const forcedValuesKeys = new WeakMap<object, string>();

const getForcedValuesKey = (
  forcedValues: FlagContext['forced'] | undefined
): string => {
  if (!forcedValues) return '';

  let forcedValuesKey = forcedValuesKeys.get(forcedValues);

  if (forcedValuesKey === undefined) {
    forcedValuesKey = JSON.stringify(forcedValues);
    forcedValuesKeys.set(forcedValues, forcedValuesKey);
  }

  return forcedValuesKey;
};

/**
 * Stable string of a context, for memoization.
 *
 * @param context - Visitor.
 */
export const getFlagContextKey = (context: FlagContext): string =>
  `${context.visitorId}\u0000${context.locale}\u0000${context.country}\u0000${
    context.url
  }\u0000${context.device}\u0000${getForcedValuesKey(context.forced)}`;

/** Clears the cached browser context (tests). */
export const resetBrowserFlagContext = (): void => {
  browserVisitorId = undefined;
  browserDevice = undefined;
  browserForcedValues = undefined;
  browserForcedValuesSerialized = undefined;
  browserForcedValuesSearch = undefined;
};
