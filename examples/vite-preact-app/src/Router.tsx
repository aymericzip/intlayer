import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import type { ComponentType, FunctionComponent } from 'preact';
import { IntlayerProvider, useLocale } from 'preact-intlayer';
import { useLocation } from 'preact-iso';
import { Suspense } from 'preact/compat';
import { useEffect } from 'preact/hooks';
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
const DocumentHeadSync: FunctionComponent<DocumentHeadSyncProps> = ({
  getHead,
}) => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = getLocaleLang(locale);
    document.documentElement.dir = getHTMLTextDir(locale);
    applyHeadTags(getHead(locale));
  }, [locale, getHead]);

  return null;
};

/** The pre-rendered URLs of the page, including the default locale at `/`. */
const pagePaths = new Set(localeMap(({ urlPrefix }) => urlPrefix || '/'));

/**
 * The locale changes in place so the cards keep their state. Other paths
 * such as `/fr/nope` render the 404 page in the locale of their prefix.
 */
export const LocaleRoutes: FunctionComponent<{ page: ComponentType }> = ({
  page: Page,
}) => {
  const { path } = useLocation();
  const locale = getLocaleFromPath(path) ?? defaultLocale;
  const isPage = pagePaths.has(path);

  return (
    <IntlayerProvider locale={locale}>
      <DocumentHeadSync getHead={isPage ? getShowcaseHead : getNotFoundHead} />
      {/* Preact needs a boundary above every dynamic dictionary. On first load
          it keeps the pre-rendered HTML until the dictionaries are there. */}
      <Suspense fallback={null}>{isPage ? <Page /> : <NotFound />}</Suspense>
    </IntlayerProvider>
  );
};
