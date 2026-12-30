import {
  getIntlayer,
  getLocaleName,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { html, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { useTracker } from 'lit-intlayer/analytics';
import { customElement, property } from 'lit/decorators.js';
import '../ui/CodeBlock';
import { cn } from '../ui/cn';
import { arrowRightIcon, arrowUpRightIcon } from '../ui/icons';
import { ShowcaseElement } from '../ui/ShowcaseElement';
import { getVisibleLocales } from '../ui/visibleLocales';
import { DOCS_URL } from './docsUrl';

/** Value of `{{framework}}` in the title: the name, in the accent color. */
const FRAMEWORK_NAME = '<span class="text-accent">Lit</span>';

/** Lines before the first locale in the snippet. */
const LINES_BEFORE_LOCALES = 2;

/** `en` stays bare, `'en-GB'` needs quotes to be a valid object key. */
const toObjectKey = (locale: LocalesValues): string =>
  /^[a-z]+$/.test(locale) ? locale : `'${locale}'`;

/** The content file of the title, with the value of the visible locales. */
const getTitleSnippet = (
  visibleLocales: LocalesValues[],
  hiddenCount: number
): string =>
  [
    'hero: {',
    '  title: insert(html(t({',
    ...visibleLocales.map(
      (locale) =>
        `    ${toObjectKey(locale)}: '${getIntlayer('showcase', locale).hero.title({ framework: '{{framework}}' }).$html}',`
    ),
    ...(hiddenCount > 0 ? [`    // + ${hiddenCount} locales`] : []),
    '  }))),',
    '}',
  ].join('\n');

/**
 * Title of the page, its two actions, and the content file that declares the
 * title. The file shows the first locales and the current one, whose line
 * lights up when the language changes.
 */
@customElement('showcase-hero')
export class ShowcaseHero extends ShowcaseElement {
  @property({ type: Number }) featureCount = 0;

  private readonly content = useIntlayer('showcase').observe(this);

  private readonly locale = useLocale(this);

  private readonly tracker = useTracker();

  private renderTitleSnippet(): TemplateResult {
    const { hero } = this.content;
    const currentLocale = this.locale.locale;
    const { visibleLocales, hiddenCount } = getVisibleLocales(
      localeMap(({ locale }) => locale),
      currentLocale
    );
    const currentLineIndex =
      LINES_BEFORE_LOCALES + visibleLocales.indexOf(currentLocale);

    return html`<figure>
      <div class="overflow-hidden rounded-xl border border-border bg-card">
        <div
          class="border-b border-border px-4 py-2.5 font-mono text-xs text-neutral"
        >
          showcase.content.ts
        </div>
        <code-block
          .code=${getTitleSnippet(visibleLocales, hiddenCount)}
          blockClass="py-4 leading-5 whitespace-pre-wrap"
          .getLineClassName=${(lineIndex: number) =>
            cn(
              'border-s-2 px-4 transition-colors',
              lineIndex === currentLineIndex
                ? 'border-accent bg-accent/8'
                : 'border-transparent'
            )}
        ></code-block>
        <div
          class="flex items-center justify-between gap-4 border-t border-border px-4 py-2.5 text-xs"
        >
          <code-block
            inline
            code="useIntlayer('showcase').hero.title({ framework })"
          ></code-block>
          <span class="text-neutral">
            ${hero.rendered}
            <span class="text-foreground">${getLocaleName(currentLocale)}</span>
          </span>
        </div>
      </div>
    </figure>`;
  }

  protected override render(): TemplateResult {
    const { hero, header } = this.content;

    return html`<section
      id="top"
      class="grid grid-cols-1 items-center gap-12 border-b border-border px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-24"
    >
      <div>
        <p class="font-mono text-xs text-neutral">
          ${hero.framework} · ${hero.featureCount({ count: this.featureCount })}
        </p>
        <h1
          class="mt-4 max-w-2xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance sm:text-5xl"
        >
          ${hero.title({ framework: FRAMEWORK_NAME })}
        </h1>
        <p class="mt-5 max-w-xl text-lg leading-7 text-neutral">
          ${hero.description}
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a
            href="#locale"
            @click=${() => this.tracker.track('features_browse_click')}
            class="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
          >
            ${hero.browse} ${arrowRightIcon()}
          </a>
          <a
            href=${getLocalizedUrl(DOCS_URL, this.locale.locale)}
            target="_blank"
            rel="noopener"
            @click=${() => this.tracker.track('documentation_click')}
            class="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]"
          >
            ${header.documentation} ${arrowUpRightIcon()}
          </a>
        </div>
      </div>

      ${this.renderTitleSnippet()}
    </section>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'showcase-hero': ShowcaseHero;
  }
}
