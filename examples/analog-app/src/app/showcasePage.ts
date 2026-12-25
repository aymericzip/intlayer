import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  INTLAYER_TOKEN,
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import { Header } from './components/layout/header';
import { Hero } from './components/layout/hero';
import { TableOfContents } from './components/layout/tableOfContents';
import { FeatureCard } from './components/ui/featureCard';
import { AnalyticsDemo } from './features/analytics/analyticsDemo';
import { CollectionsDemo } from './features/collections/collectionsDemo';
import { CompatDemo } from './features/compat/compatDemo';
import { ContentFilesDemo } from './features/contentFiles/contentFilesDemo';
import { DatabaseDemo } from './features/database/databaseDemo';
import { EditorDemo } from './features/editor/editorDemo';
import { ExperimentsDemo } from './features/experiments/experimentsDemo';
import { featureCardIds, featureCards } from './features/featureCards';
import { FlagsDemo } from './features/flags/flagsDemo';
import { FormattingDemo } from './features/formatting/formattingDemo';
import { HtmlDemo } from './features/html/htmlDemo';
import { ImportModesDemo } from './features/importModes/importModesDemo';
import { LiveDemo } from './features/live/liveDemo';
import { LocaleDemo } from './features/locale/localeDemo';
import { MarkdownDemo } from './features/markdown/markdownDemo';
import { ContentNodesDemo } from './features/nodes/contentNodesDemo';
import { VariantsDemo } from './features/variants/variantsDemo';
import { injectShowcaseLinks } from './utils/injectShowcaseLinks';
import { getRouteLocale } from './utils/showcaseRouteMeta';

/**
 * The showcase page, rendered by `index.page.ts` (`/`) and `[locale].page.ts`
 * (`/fr`, `/he-IL`…). It is one ruled sheet, as on intlayer.org: the
 * content sits between two vertical hairlines and every section is closed by a
 * horizontal one.
 *
 * Each demo is a `@defer` block: its code loads when it nears the viewport,
 * and the pre-rendered HTML holds it already (incremental hydration), for
 * crawlers and AI agents.
 */
@Component({
  selector: 'app-showcase-page',
  imports: [
    AnalyticsDemo,
    CollectionsDemo,
    CompatDemo,
    ContentFilesDemo,
    ContentNodesDemo,
    DatabaseDemo,
    EditorDemo,
    ExperimentsDemo,
    FeatureCard,
    FlagsDemo,
    FormattingDemo,
    Header,
    Hero,
    HtmlDemo,
    ImportModesDemo,
    IntlayerNodeComponent,
    LiveDemo,
    LocaleDemo,
    MarkdownDemo,
    TableOfContents,
    VariantsDemo,
  ],
  template: `
    <app-header />

    <div class="mx-auto max-w-7xl border-border xl:border-x">
      <app-hero [featureCount]="cardIds.length" />

      <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside class="hidden border-e border-border lg:block">
          <div class="sticky top-14 p-4">
            <app-table-of-contents [cardIds]="cardIds" />
          </div>
        </aside>

        <main class="min-w-0">
          <app-feature-card
            cardId="locale"
            [index]="1"
            [total]="cardIds.length"
            [docsPath]="cards.locale.docsPath"
            [sources]="cards.locale.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-locale-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="nodes"
            [index]="2"
            [total]="cardIds.length"
            [docsPath]="cards.nodes.docsPath"
            [sources]="cards.nodes.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-content-nodes-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="markdown"
            [index]="3"
            [total]="cardIds.length"
            [docsPath]="cards.markdown.docsPath"
            [sources]="cards.markdown.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-markdown-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="html"
            [index]="4"
            [total]="cardIds.length"
            [docsPath]="cards.html.docsPath"
            [sources]="cards.html.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-html-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="formatting"
            [index]="5"
            [total]="cardIds.length"
            [docsPath]="cards.formatting.docsPath"
            [sources]="cards.formatting.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-formatting-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="variants"
            [index]="6"
            [total]="cardIds.length"
            [docsPath]="cards.variants.docsPath"
            [sources]="cards.variants.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-variants-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="collections"
            [index]="7"
            [total]="cardIds.length"
            [docsPath]="cards.collections.docsPath"
            [sources]="cards.collections.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-collections-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="importModes"
            [index]="8"
            [total]="cardIds.length"
            [docsPath]="cards.importModes.docsPath"
            [sources]="cards.importModes.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-import-modes-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="live"
            [index]="9"
            [total]="cardIds.length"
            [docsPath]="cards.live.docsPath"
            [sources]="cards.live.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-live-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="editor"
            [index]="10"
            [total]="cardIds.length"
            [docsPath]="cards.editor.docsPath"
            [sources]="cards.editor.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-editor-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="flags"
            [index]="11"
            [total]="cardIds.length"
            [docsPath]="cards.flags.docsPath"
            [sources]="cards.flags.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-flags-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="experiments"
            [index]="12"
            [total]="cardIds.length"
            [docsPath]="cards.experiments.docsPath"
            [sources]="cards.experiments.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-experiments-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="analytics"
            [index]="13"
            [total]="cardIds.length"
            [docsPath]="cards.analytics.docsPath"
            [sources]="cards.analytics.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-analytics-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="database"
            [index]="14"
            [total]="cardIds.length"
            [docsPath]="cards.database.docsPath"
            [sources]="cards.database.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-database-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="contentFiles"
            [index]="15"
            [total]="cardIds.length"
            [docsPath]="cards.contentFiles.docsPath"
            [sources]="cards.contentFiles.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-content-files-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
          <app-feature-card
            cardId="compat"
            [index]="16"
            [total]="cardIds.length"
            [docsPath]="cards.compat.docsPath"
            [sources]="cards.compat.sources"
          >
            @defer (on viewport; hydrate on viewport) {
              <app-compat-demo />
            } @placeholder {
              <div class="h-48 rounded-xl border border-border bg-card"></div>
            }
          </app-feature-card>
        </main>
      </div>

      <footer class="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
        <intlayer-node [node]="content().footer" />
      </footer>
    </div>
  `,
  host: { class: 'block min-h-screen' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcasePage {
  protected readonly cards = featureCards;
  protected readonly cardIds = featureCardIds;
  protected readonly content = useIntlayer('showcase');

  constructor() {
    const intlayer = inject(INTLAYER_TOKEN);

    // The URL sets the locale. The route emits at once, before the children
    // read their content, and again when `/fr` becomes `/es`: the page is
    // reused between two locales of `[locale].page.ts`.
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((paramMap) => intlayer.setLocale(getRouteLocale(paramMap)));

    // `<html lang dir>`, canonical and `hreflang` links; the `<title>` and
    // `<meta>` tags come from `showcaseRouteMeta`
    injectShowcaseLinks(useLocale().locale);
  }
}
