import { localeMap } from 'intlayer';
import { intlayer, setVariant } from 'remix-intlayer';
import { asyncContext } from 'remix/middleware/async-context';
import { render } from 'remix/middleware/render';
import { staticFiles } from 'remix/middleware/static';
import { createRouter } from 'remix/router';
import { assets } from './assets';
import { HTMLFragment } from './components/ui/HTMLFragment';
import { CompatRows } from './features/compat/CompatRows';
import { parseSearchParams as parseCompatCount } from './features/compat/public/compatState';
import {
  DatabaseResults,
  readDatabase,
} from './features/database/DatabaseDemo';
import { ExperimentClicks } from './features/experiments/ExperimentsDemo';
import { FormattingRows } from './features/formatting/FormattingRows';
import { parseSearchParams as parseFormattingState } from './features/formatting/public/formattingState';
import { renderEditedHtml } from './features/html/HtmlDemo';
import { loadDynamicDescription } from './features/importModes/ImportModesDemo';
import { LiveContent } from './features/live/LiveDemo';
import { compileEditedMarkdown } from './features/markdown/MarkdownDemo';
import { ContentNodesResults } from './features/nodes/ContentNodesResults';
import { parseSearchParams as parseContentNodesState } from './features/nodes/public/contentNodesState';
import { TONES, ToneMessage } from './features/variants/VariantsDemo';
import { routes } from './routes';
import { renderFragment } from './utils/renderFragment';
import { getRobots, getSitemap } from './utils/siteFiles';
import { NotFoundPage } from './views/NotFoundPage';
import { ShowcasePage } from './views/ShowcasePage';

/** Path of the browser entry: hydrates the client entries of every page. */
const BROWSER_ENTRY = 'src/entry.browser.ts';

/** Every locale of `intlayer.config.ts`. */
const locales = localeMap(({ locale }) => locale);

/**
 * Middleware, in order: static files (favicons, font, CSS) before anything
 * else; the request context for `getContext()`; `intlayer()`, which resolves
 * the locale from the URL (`/fr/…`), redirects `/en` to `/` and serves every
 * route without its prefix (it also gives `getFlag` the visitor of the
 * request: the `INTLAYER_VISITOR` cookie, `?intlayer_force=`); the renderer.
 */
export const router = createRouter({
  middleware: [
    staticFiles('./public', { index: false }),
    asyncContext(),
    intlayer(),
    render({ assets }),
  ],
});

// The fragments of the frames, mapped before the catch-all 404
router.map(routes.demos, {
  actions: {
    contentNodes(context) {
      return renderFragment(
        context,
        <ContentNodesResults
          state={parseContentNodesState(context.url.searchParams)}
        />
      );
    },
    formatting(context) {
      return renderFragment(
        context,
        <FormattingRows
          state={parseFormattingState(context.url.searchParams)}
        />
      );
    },
    markdownRenderer(context) {
      const source = context.url.searchParams.get('source') ?? '';

      return renderFragment(
        context,
        <HTMLFragment html={compileEditedMarkdown(source)} />
      );
    },
    htmlRenderer(context) {
      const source = context.url.searchParams.get('source') ?? '';

      return renderFragment(
        context,
        <HTMLFragment html={renderEditedHtml(source)} />
      );
    },
    async importModes(context) {
      const requestedLocale = context.url.searchParams.get('locale');
      const locale = locales.find(
        (supportedLocale) => supportedLocale === requestedLocale
      );

      if (!locale) return new Response('Bad Request', { status: 400 });

      return renderFragment(
        context,
        <p class="mt-3 rounded-lg bg-background px-4 py-3 text-sm">
          {await loadDynamicDescription(locale)}
        </p>
      );
    },
    async database(context) {
      const reads = await readDatabase(
        context.url.searchParams,
        context.intlayer.locale
      );

      return renderFragment(context, <DatabaseResults reads={reads} />);
    },
    live(context) {
      const searchParams = context.url.searchParams;
      const revision = Number(searchParams.get('revision'));

      return renderFragment(
        context,
        <LiveContent
          revision={Number.isInteger(revision) && revision > 0 ? revision : 0}
          lastUpdateTime={searchParams.get('time') ?? ''}
        />
      );
    },
    compat(context) {
      return renderFragment(
        context,
        <CompatRows count={parseCompatCount(context.url.searchParams)} />
      );
    },
    toneMessage(context) {
      const requestedTone = context.url.searchParams.get('tone');
      const tone = TONES.find(
        (supportedTone) => supportedTone === requestedTone
      );

      if (!tone) return new Response('Bad Request', { status: 400 });

      // The ambient variant of this request: `useIntlayer('tone-message')`
      // reads it without a selector
      setVariant(tone);

      return renderFragment(context, <ToneMessage />);
    },
    experimentClicks(context) {
      const clicks = Number(context.url.searchParams.get('clicks'));

      return renderFragment(
        context,
        <ExperimentClicks
          clicks={Number.isInteger(clicks) && clicks > 0 ? clicks : 0}
        />
      );
    },
  },
});

router.map(routes, {
  actions: {
    async assets(context) {
      return (
        (await assets.fetch(context.request)) ??
        new Response('Not Found', { status: 404 })
      );
    },
    sitemap() {
      return new Response(getSitemap(), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8' },
      });
    },
    robots() {
      return new Response(getRobots(), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    },
    async home(context) {
      return context.render(
        <ShowcasePage
          // Path and query without the locale prefix
          canonicalLocation={{
            pathname: context.url.pathname,
            search: context.url.search,
          }}
          scriptEntry={await assets.getScriptEntry(BROWSER_ENTRY)}
        />
      );
    },
    async notFound(context) {
      return context.render(
        <NotFoundPage
          scriptEntry={await assets.getScriptEntry(BROWSER_ENTRY)}
        />,
        { status: 404 }
      );
    },
  },
});
