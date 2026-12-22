import { getHTMLTextDir, getLocaleLang, type LocalesValues } from 'intlayer';
import localFont from 'next/font/local';
import type { FC, ReactNode } from 'react';
import { ThemeScript } from './ThemeScript';
import '../../app/globals.css';

const geist = localFont({
  src: '../../app/fonts/Geist-VariableFont_wght.woff2',
  variable: '--font-geist',
  weight: '100 900',
});

type DocumentProps = {
  locale: LocalesValues;
  children: ReactNode;
};

/**
 * `<html>` of every page, with the `lang` and `dir` of the locale: rendered by
 * the locale layout and by the 404 page, which sits outside of it.
 */
export const Document: FC<DocumentProps> = ({ locale, children }) => (
  // The theme script sets `data-theme` before React hydrates `<html>`
  <html
    lang={getLocaleLang(locale)}
    dir={getHTMLTextDir(locale)}
    className={geist.variable}
    suppressHydrationWarning
  >
    <head>
      <ThemeScript />
    </head>
    <body>{children}</body>
  </html>
);
