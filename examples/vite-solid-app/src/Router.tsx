import { createRouter, useLocation } from '@solidjs/router';
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { IntlayerProvider } from 'solid-intlayer';
import { type Component, createEffect } from 'solid-js';
import { App } from './App';
import { NotFound } from './components/layout/NotFound';
import { getNotFoundHead } from './utils/getNotFoundHead';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { applyHeadTags, type HeadTag } from './utils/headTags';

/**
 * Route component of one view, in every locale. The locale is read from the
 * URL, so a switch re-renders the view in place: the page stays mounted, with
 * the state of its cards and the scroll. After a client switch or navigation,
 * it updates `<html lang dir>` and the localized `<head>` tags of the view,
 * the same ones the pre-render writes.
 */
const createLocalizedView =
  (getHead: (locale: LocalesValues) => HeadTag[], View: Component): Component =>
  () => {
    const location = useLocation();
    const locale = (): LocalesValues =>
      getLocaleFromPath(location.pathname) ?? defaultLocale;

    createEffect(locale, (currentLocale) => {
      document.documentElement.lang = getLocaleLang(currentLocale);
      document.documentElement.dir = getHTMLTextDir(currentLocale);
      applyHeadTags(getHead(currentLocale));
    });

    return (
      <IntlayerProvider locale={locale()}>
        <View />
      </IntlayerProvider>
    );
  };

/**
 * Two routes, each listing the paths of every locale (the router keeps the
 * component of a route while only its path changes): the page (`/`, `/fr`…)
 * and its 404 page for any other path under a locale (`/nope`, `/fr/nope`).
 * The router ranks `/fr/*rest` above `/*rest`.
 */
export const Router = createRouter({
  explicitLinks: true,
  routes: [
    {
      path: localeMap(({ urlPrefix }) => urlPrefix || '/'),
      component: createLocalizedView(getShowcaseHead, App),
    },
    {
      path: localeMap(({ urlPrefix }) => `${urlPrefix}/*rest`),
      component: createLocalizedView(getNotFoundHead, NotFound),
    },
  ],
});
