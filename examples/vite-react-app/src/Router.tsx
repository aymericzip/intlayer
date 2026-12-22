import {
  getHTMLTextDir,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { type FC, type PropsWithChildren, useEffect } from 'react';
import { IntlayerProvider, useLocale } from 'react-intlayer';
import { Outlet, Route, Routes } from 'react-router-dom';
import { NotFound } from './components/layout/NotFound';
import { getNotFoundHead } from './utils/getNotFoundHead';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { applyHeadTags, type HeadTag } from './utils/headTags';

type DocumentHeadSyncProps = {
  /** Head tags of the view, in a locale. */
  getHead: (locale: LocalesValues) => HeadTag[];
};

/**
 * Keeps `<html lang dir>` and the localized `<head>` tags of the view in sync
 * after a client switch or navigation. The pre-render writes the same tags.
 */
const DocumentHeadSync: FC<DocumentHeadSyncProps> = ({ getHead }) => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = getLocaleLang(locale);
    document.documentElement.dir = getHTMLTextDir(locale);
    applyHeadTags(getHead(locale));
  }, [locale, getHead]);

  return null;
};

/**
 * One route per locale, built with `localeMap`: `/` for English (the default
 * locale has no prefix), `/fr` and `/es` for the others. Each route gives its
 * locale to `IntlayerProvider`; its index renders the page and any other path
 * (`/nope`, `/fr/nope`) the 404 page of that locale. Rendered inside
 * `BrowserRouter` in the browser and `StaticRouter` at build time.
 */
export const LocaleRoutes: FC<PropsWithChildren> = ({ children }) => (
  <Routes>
    {localeMap(({ locale, urlPrefix }) => (
      <Route
        key={locale}
        path={urlPrefix || '/'}
        element={
          <IntlayerProvider locale={locale}>
            <Outlet />
          </IntlayerProvider>
        }
      >
        <Route
          index
          element={
            <>
              <DocumentHeadSync getHead={getShowcaseHead} />
              {children}
            </>
          }
        />
        <Route
          path="*"
          element={
            <>
              <DocumentHeadSync getHead={getNotFoundHead} />
              <NotFound />
            </>
          }
        />
      </Route>
    ))}
  </Routes>
);
