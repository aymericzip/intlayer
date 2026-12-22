import { get, route } from 'remix/routes';

/**
 * Every route, declared once without a locale: the `intlayer()` middleware
 * serves `/fr/demos/formatting` as `/demos/formatting` in French.
 */
export const routes = route({
  assets: get('/assets/*path'),
  sitemap: get('/sitemap.xml'),
  robots: get('/robots.txt'),
  home: get('/'),
  // HTML fragments rendered into the `<Frame>`s of the cards
  demos: {
    contentNodes: get('/demos/content-nodes'),
    formatting: get('/demos/formatting'),
    markdownRenderer: get('/demos/markdown-renderer'),
    htmlRenderer: get('/demos/html-renderer'),
    importModes: get('/demos/import-modes'),
    database: get('/demos/database'),
    live: get('/demos/live'),
    experimentClicks: get('/demos/experiment-clicks'),
    toneMessage: get('/demos/tone-message'),
    compat: get('/demos/compat'),
  },
  notFound: get('/*path'),
});
