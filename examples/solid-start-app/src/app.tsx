import { MetaProvider } from '@solidjs/meta';
import { Router, useLocation } from '@solidjs/router';
import { FileRoutes } from '@solidjs/start/router';
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from 'intlayer';
import { IntlayerProvider } from 'solid-intlayer';
import { MarkdownProvider } from 'solid-intlayer/markdown';
import {
  type Component,
  createEffect,
  type ParentProps,
  Suspense,
} from 'solid-js';
import { Callout } from './components/markdown/Callout';
import { renderMarkdown } from './components/markdown/renderMarkdown';
import './app.css';

/**
 * The URL is the source of truth for the locale: `/` is English, `/fr`
 * French… The 404 page of `/fr/unknown` is French too.
 */
const RootLayout: Component<ParentProps> = (props) => {
  const location = useLocation();
  const locale = () => getLocaleFromPath(location.pathname) ?? defaultLocale;

  // `entry-server.tsx` renders `<html>`: client-side locale changes update it
  createEffect(() => {
    document.documentElement.setAttribute('lang', getLocaleLang(locale()));
    document.documentElement.setAttribute('dir', getHTMLTextDir(locale()));
  });

  return (
    <MetaProvider>
      <IntlayerProvider locale={locale()}>
        <MarkdownProvider
          renderMarkdown={renderMarkdown}
          components={{ Callout }}
        >
          <Suspense>{props.children}</Suspense>
        </MarkdownProvider>
      </IntlayerProvider>
    </MetaProvider>
  );
};

/**
 * `explicitLinks`: only `<A>` navigates in the router. Plain anchors keep the
 * browser behavior: `#card` scrolls, `?intlayer_force=` reloads the page.
 */
const App: Component = () => (
  <Router root={RootLayout} explicitLinks>
    <FileRoutes />
  </Router>
);

export default App;
