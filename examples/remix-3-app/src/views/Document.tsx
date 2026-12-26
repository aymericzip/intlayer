import { getHTMLTextDir, getLocaleLang } from 'intlayer';
import { getAnalyticsProps, getEditorProps, useLocale } from 'remix-intlayer';
import { IntlayerAnalytics } from 'remix-intlayer/analytics';
import { IntlayerEditor } from 'remix-intlayer/editor';
import { type Handle, type RemixNode, unsafeHTML } from 'remix/component';
import { ImportMap } from 'remix/component/server';

/** What `assets.getScriptEntry()` returns for the browser entry. */
export type ScriptEntry = {
  href: string;
  preloads: string[];
  importMap: { imports?: Record<string, string> };
};

type DocumentProps = {
  /** Localized `<title>`, description, canonical, alternates… */
  head: RemixNode;
  scriptEntry: ScriptEntry;
  children?: RemixNode;
};

/** Applies the saved theme, else the system one, before the first paint. */
const THEME_SCRIPT = `try {
  const savedTheme = localStorage.getItem('theme');
  document.documentElement.dataset.theme =
    savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
} catch {}`;

/**
 * The HTML shell, in the locale of the request: `lang` and `dir` on `<html>`
 * (`rtl` for Arabic and Hebrew). `data-theme` belongs to the browser: client
 * navigations keep it.
 */
export const Document = (handle: Handle<DocumentProps>) => () => {
  const { locale } = useLocale();
  const { head, scriptEntry, children } = handle.props;

  return (
    <html
      lang={getLocaleLang(locale)}
      dir={getHTMLTextDir(locale)}
      data-rmx-preserve-attrs="data-theme"
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script innerHTML={unsafeHTML(THEME_SCRIPT)} />
        {head}
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="preload"
          href="/Geist-VariableFont_wght.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/styles.css" />
        <ImportMap value={scriptEntry.importMap} />
        {scriptEntry.preloads.map((href) => (
          <link key={href} rel="modulepreload" href={href} />
        ))}
        <script type="module" src={scriptEntry.href} />
      </head>
      <body>
        {children}
        {/* Page views and goals, with the settings read on the server */}
        <IntlayerAnalytics {...getAnalyticsProps()} />
        {/* Visual editor: only loaded when the page is shown in its frame */}
        <IntlayerEditor {...getEditorProps()} />
      </body>
    </html>
  );
};
