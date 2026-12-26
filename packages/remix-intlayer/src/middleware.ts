import { internationalization, routing } from '@intlayer/config/built';
import { getConfiguration } from '@intlayer/config/node';
import { getLocaleFromRequest } from '@intlayer/core/localization';
import { getCookie, getLocaleFromStorageServer } from '@intlayer/core/utils';
import { prepareIntlayerServer } from '@intlayer/engine/build';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { Locale } from '@intlayer/types/allLocales';
import type {
  DeclaredLocales,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import type { Middleware, RequestContext } from 'remix/router';
import {
  INTLAYER_CONTEXT_PROPERTY,
  Intlayer,
  type IntlayerState,
} from './context';
import {
  EDITOR_DICTIONARIES_PATH,
  EDITOR_FRAME_VARY,
  isEditorConfigured,
  isEditorFrameRequest,
} from './editor/editorFrameRequest';
import { createRequestFlagContext, IntlayerFlagContext } from './flagContext';
import {
  createLocaleRouting,
  type LocaleRoutingAction,
  type LocaleRoutingOptions,
} from './localeRouting';
import { withResponseHeaders, writeLocaleHeaders } from './persistLocale';
import { requestStorage } from './requestStorage';

export type IntlayerMiddlewareOptions = LocaleRoutingOptions & {
  /**
   * Ambient variant of every request, like the `variant` prop of the
   * `IntlayerProvider` of `react-intlayer`: a value, or a function of the
   * request context returning one. A call-site `variant` wins, and
   * `setVariant` replaces it for the rest of a request.
   *
   * @example
   * ```ts
   * intlayer({ variant: (context) => (isMember(context) ? 'member' : undefined) });
   * ```
   */
  variant?:
    | ProviderVariant
    | ((context: RequestContext) => ProviderVariant | undefined);
};

/**
 * Builds the redirect response of a locale-routing decision.
 *
 * Built by hand rather than with `Response.redirect`, whose headers are
 * immutable and could not carry the locale cookie.
 */
const createRedirectResponse = (
  action: Extract<LocaleRoutingAction, { kind: 'redirect' }>
): Response => {
  const headers = new Headers({ location: action.location });

  if (action.persistLocale) {
    writeLocaleHeaders(headers, action.persistLocale, { includeCookie: true });
  }

  return new Response(null, { status: action.status, headers });
};

/**
 * Locale held by the cookies of a request, as configured in `routing.storage`.
 */
const getStoredLocale = (request: Request): Locale | undefined =>
  getLocaleFromStorageServer({
    getCookie: (name) =>
      getCookie(name, request.headers.get('cookie') ?? undefined),
  });

/**
 * Remix 3 router middleware handling the internationalization layer:
 * locale routing (redirects and internal rewrites, as `next-intlayer` and
 * `vite-intlayer` do), locale resolution and locale persistence.
 *
 * Locale routing follows `routing.mode`. In the prefix modes, `/fr/about` is
 * served from the `/about` route as French, `/about` is redirected to the
 * localized URL of the detected locale (cookie / header, then
 * `Accept-Language`) unless that locale needs no prefix, and `routing.rewrite`
 * rules are applied both ways (`/fr/about` → `/fr/a-propos`). The router
 * therefore matches every locale against the same unprefixed routes, and
 * `routing.enableProxy: false` turns the routing off while keeping the
 * locale resolution.
 *
 * The resolved locale is exposed as `context.get(Intlayer)` /
 * `context.intlayer`, and the rest of the request runs inside an
 * `AsyncLocalStorage` scope bound to the request context, so the hooks of this
 * package (`useLocale`, `useIntlayer`, `useDictionary`) read that state from
 * anywhere downstream — route handlers, views, Remix UI components — with the
 * same signature as `react-intlayer`.
 *
 * @param options - Locale-routing options.
 *
 * @example
 * ```ts
 * import { createRouter } from 'remix/router';
 * import { intlayer, useIntlayer } from 'remix-intlayer';
 *
 * const router = createRouter({ middleware: [intlayer()] });
 *
 * // Serves `/`, `/fr`, `/es`… — the locale comes from the request context.
 * router.get('/', () => {
 *   const { title } = useIntlayer('home');
 *   return new Response(title);
 * });
 * ```
 */
export const intlayer = (
  options: IntlayerMiddlewareOptions = {}
): Middleware<{
  key: typeof Intlayer;
  value: IntlayerState;
  property: typeof INTLAYER_CONTEXT_PROPERTY;
}> => {
  // Ensures the generated dictionaries exist when the server starts without a
  // prior `intlayer build`: requests wait for them in that case only.
  const configuration = getConfiguration();
  const waitForDictionaries = prepareIntlayerServer(configuration, {
    label: 'remix-intlayer',
  });

  const { variant, ...routingOptions } = options;
  const resolveLocaleRouting = createLocaleRouting(
    {
      internationalization:
        configuration.internationalization ?? internationalization,
      routing: configuration.routing ?? routing,
    },
    routingOptions
  );

  const isEditorEnabled = isEditorConfigured();

  return async (context, next) => {
    if (isEditorEnabled && context.url.pathname === EDITOR_DICTIONARIES_PATH) {
      await waitForDictionaries();

      return Response.json(getUnmergedDictionaries(configuration), {
        headers: { 'cache-control': 'no-cache' },
      });
    }

    const action = resolveLocaleRouting(context);

    if (action.kind === 'redirect') return createRedirectResponse(action);

    await waitForDictionaries();

    let routedLocale: Locale | undefined;

    if (action.kind === 'rewrite') {
      // The router matches against `context.url`, so reassigning it is the
      // internal rewrite. The original request stays untouched.
      context.url = new URL(action.path, context.url);
      routedLocale = action.locale;
    }

    const locale =
      routedLocale ?? ((await getLocaleFromRequest(context)) as Locale);

    if (routedLocale) {
      // Propagates the locale downstream through the configured storage
      // header, like the Next.js and Vite proxies do.
      writeLocaleHeaders(context.headers, routedLocale);
    }

    const state: IntlayerState = {
      locale: locale as DeclaredLocales,
      defaultLocale: (configuration.internationalization?.defaultLocale ??
        internationalization.defaultLocale) as DeclaredLocales,
      availableLocales: (configuration.internationalization?.locales ??
        internationalization.locales) as DeclaredLocales[],
      variant: typeof variant === 'function' ? variant(context) : variant,
      ...(isEditorEnabled &&
        isEditorFrameRequest(context.headers) && { isEditorFrame: true }),
    };

    context.set(Intlayer, state, { property: INTLAYER_CONTEXT_PROPERTY });

    const flagContext = createRequestFlagContext(
      context.request,
      () => state.locale
    );
    context.set(IntlayerFlagContext, flagContext);

    const response = await requestStorage.run(context, next);
    const responseHeaders = new Headers();

    if (routedLocale) {
      // The locale the request was routed to is stored for the next visits:
      // `/` then redirects to it. Written only when the cookie differs.
      writeLocaleHeaders(responseHeaders, routedLocale, {
        includeCookie: getStoredLocale(context.request) !== routedLocale,
      });
    }

    // A visitor id created while reading a flag is kept for the next visits
    const visitorCookie = flagContext.getVisitorCookie();
    if (visitorCookie) responseHeaders.append('set-cookie', visitorCookie);

    // A cache must not serve the page of the editor frame to the visitors
    if (isEditorEnabled) {
      const vary = response.headers.get('vary');
      responseHeaders.set(
        'vary',
        vary ? `${vary}, ${EDITOR_FRAME_VARY}` : EDITOR_FRAME_VARY
      );
    }

    return withResponseHeaders(response, responseHeaders);
  };
};
