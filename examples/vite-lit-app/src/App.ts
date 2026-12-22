import { html, isServer, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import './components/layout/Header';
import './components/layout/Hero';
import './components/layout/NotFound';
import './components/layout/TableOfContents';
import './components/ui/FeatureCard';
import { takePreRenderedChildren } from './components/ui/preRenderedChildren';
import { ShowcaseElement } from './components/ui/ShowcaseElement';
import { featureCards } from './features/featureCards';
import {
  isPageUrl,
  LocaleRouteController,
  LocationController,
} from './routing';
import { getNotFoundHead } from './utils/getNotFoundHead';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { HeadController } from './utils/HeadController';

const cardIds = featureCards.map((featureCard) => featureCard.id);

/**
 * The page, as one ruled sheet as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 *
 * Defined once Intlayer is installed (see `main.ts`). The pre-rendered page
 * holds an inert copy of this element's content: it is replaced by the first
 * render, before the next paint.
 */
export class ShowcaseApp extends ShowcaseElement {
  private readonly content = useIntlayer('showcase').observe(this);

  /** The URL: a locale URL renders the page, any other the 404 page. */
  private readonly locationController = new LocationController(this);

  constructor() {
    super();
    new LocaleRouteController(this);
    new HeadController(this, (locale) =>
      this.isNotFound() ? getNotFoundHead(locale) : getShowcaseHead(locale)
    );
  }

  private isNotFound(): boolean {
    return !isPageUrl(this.locationController.location.pathname);
  }

  protected override createRenderRoot(): HTMLElement {
    if (!isServer) {
      // Lazy elements keep their pre-rendered markup until their chunk loads
      takePreRenderedChildren(this);
      this.replaceChildren();
    }

    return this;
  }

  protected override render(): TemplateResult {
    // `/nope`, `/fr/nope`: the 404 page, in the locale of the prefix
    if (this.isNotFound())
      return html`<showcase-not-found></showcase-not-found>`;

    return html`<div class="min-h-screen">
      <showcase-header></showcase-header>

      <div class="mx-auto max-w-7xl border-border min-[80rem]:border-x">
        <showcase-hero .featureCount=${featureCards.length}></showcase-hero>

        <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside class="hidden border-e border-border lg:block">
            <div class="sticky top-14 p-4">
              <table-of-contents .cardIds=${cardIds}></table-of-contents>
            </div>
          </aside>

          <main class="min-w-0">
            ${featureCards.map(
              (featureCard, index) =>
                html`<feature-card
                  .cardId=${featureCard.id}
                  .index=${index + 1}
                  .total=${featureCards.length}
                  .docsPath=${featureCard.docsPath}
                  .sources=${featureCard.sources}
                  .demo=${featureCard.demo}
                ></feature-card>`
            )}
          </main>
        </div>

        <footer class="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
          ${this.content.footer}
        </footer>
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'showcase-app': ShowcaseApp;
  }
}
