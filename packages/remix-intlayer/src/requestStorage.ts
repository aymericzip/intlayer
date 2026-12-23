import { AsyncLocalStorage } from 'node:async_hooks';
import { setFlagContextResolver } from '@intlayer/core/flags';
import { registerAmbientLocaleResolver } from '@intlayer/core/interpreter';
import type {
  DeclaredLocales,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import type { RequestContext } from 'remix/router';
import { Intlayer, type IntlayerState } from './context';
import { IntlayerFlagContext, type RequestFlagContext } from './flagContext';

/**
 * Request context of the request being handled, made available to every
 * function running inside the `intlayer()` middleware scope — route handlers,
 * views, Remix UI components rendered from them — without passing it around.
 */
export const requestStorage = new AsyncLocalStorage<RequestContext<any, any>>();

/**
 * Returns the Intlayer state of the request being handled, if any.
 */
export const getIntlayerState = (): IntlayerState | undefined =>
  requestStorage.getStore()?.get(Intlayer) as IntlayerState | undefined;

/**
 * Returns the locale of the request being handled, if any.
 */
export const getRequestLocale = (): DeclaredLocales | undefined =>
  getIntlayerState()?.locale;

/**
 * Returns the ambient variant of the request being handled, if any.
 */
export const getRequestVariant = (): ProviderVariant | undefined =>
  getIntlayerState()?.variant;

/**
 * Sets the ambient variant of the request being handled: every dictionary
 * read afterwards without a call-site `variant` uses it, like the `variant`
 * prop of the `IntlayerProvider` of `react-intlayer` (`setVariant` of
 * `react-intlayer/server`). Call it from a route handler or a middleware
 * placed after `intlayer()`. Outside a request, it does nothing.
 *
 * Accepts a name (`'school1'`), an ordered preference chain
 * (`['school1', 'default']`), or a per-key map
 * (`{ 'tone-message': 'casual', default: 'base' }`).
 *
 * @param variant - Ambient variant, `undefined` to clear it.
 *
 * @example
 * ```ts
 * router.get('/casual', (context) => {
 *   setVariant('casual');
 *   return context.render(<Greeting />); // useIntlayer('tone-message')
 * });
 * ```
 */
export const setVariant = (variant: ProviderVariant | undefined): void => {
  const state = getIntlayerState();

  if (state) state.variant = variant;
};

// Lets a bare `getIntlayer` / `getDictionary` from any Intlayer package resolve
// to the locale of the request being handled.
registerAmbientLocaleResolver(getRequestLocale);

// Lets `getFlag`, `getFlags` and the flag-driven dictionaries decide for the
// visitor of the request being handled (cookie, `?intlayer_force=`…).
setFlagContextResolver(() =>
  (
    requestStorage.getStore()?.get(IntlayerFlagContext) as
      | RequestFlagContext
      | undefined
  )?.getContext()
);
