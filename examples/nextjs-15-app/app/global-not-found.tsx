import type { Metadata } from 'next';
import { IntlayerProvider } from 'next-intlayer';
import { getLocale } from 'next-intlayer/server';
import type { ReactElement } from 'react';
import { Document } from '../components/layout/Document';
import {
  getNotFoundMetadata,
  NotFoundPage,
} from '../components/layout/NotFoundPage';

/**
 * Localized 404 of every URL no route matches (`experimental.globalNotFound`).
 * It renders its own `<html>`, outside the locale layout. No params here:
 * `getLocale` reads the locale the middleware took from the URL
 * (`x-intlayer-locale` header). Rendered as a page, not thrown: the HTML holds
 * the whole 404.
 */
export const generateMetadata = async (): Promise<Metadata> =>
  getNotFoundMetadata(await getLocale());

const GlobalNotFound = async (): Promise<ReactElement> => {
  const locale = await getLocale();

  return (
    <Document locale={locale}>
      <IntlayerProvider locale={locale}>
        <NotFoundPage />
      </IntlayerProvider>
    </Document>
  );
};

export default GlobalNotFound;
