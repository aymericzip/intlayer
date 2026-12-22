import {
  getHTMLTextDir,
  getLocaleLang,
  getLocaleName,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import { html, isServer, type TemplateResult } from 'lit';
import { useIntlayer, useLocaleStorage } from 'lit-intlayer';
import { customElement } from 'lit/decorators.js';
import '../../components/ui/CodeBlock';
import { cn } from '../../components/ui/cn';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { useLocaleSwitch } from '../../routing';

const fact = (label: unknown, value: unknown): TemplateResult =>
  html`<div
    class="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0"
  >
    <dt class="text-sm text-neutral">${label}</dt>
    <dd class="text-end font-mono text-sm">${value}</dd>
  </div>`;

/** Reads the current locale, switches it, and lists the localized URLs. */
@customElement('locale-demo')
export class LocaleDemo extends ShowcaseElement {
  private readonly content = useIntlayer('locale-card').observe(this);

  private readonly locale = useLocaleSwitch(this);

  protected override render(): TemplateResult {
    const { content } = this;
    const { locale, setLocale } = this.locale;
    // Storage only exists in the browser: the pre-rendered page shows none
    const storedLocale = isServer
      ? undefined
      : useLocaleStorage().localeStorage;
    // Path of the page without its locale prefix: the alternates are built from it
    const multilingualUrls = getMultilingualUrls('/');
    const { visibleLocales, hiddenCount } = getVisibleLocales(
      localeMap(({ locale: urlLocale }) => urlLocale),
      locale
    );

    return html`<div class="grid gap-4 lg:grid-cols-2">
      ${panel(
        { title: content.currentLocaleTitle },
        html`<dl>
          ${fact(content.facts.locale, locale)}
          ${fact(content.facts.ownName, getLocaleName(locale))}
          ${fact(content.facts.htmlLang, getLocaleLang(locale))}
          ${fact(content.facts.direction, getHTMLTextDir(locale))}
          ${fact(content.facts.stored, storedLocale ?? content.nothingStored)}
        </dl>`
      )}

      <div class="grid gap-4">
        ${panel(
          { title: content.switchTitle },
          html`<p class="mb-3 text-sm text-neutral">
              ${content.switchDescription}
            </p>
            <!-- The first locales and the current one: the header lists them all -->
            <div
              class="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2"
            >
              ${visibleLocales.map(
                (optionLocale) =>
                  html`<button
                    type="button"
                    lang=${optionLocale}
                    @click=${() => setLocale(optionLocale)}
                    class=${cn(
                      'cursor-pointer rounded-lg border px-3 py-2 text-start transition-colors',
                      optionLocale === locale
                        ? 'border-accent bg-accent/10'
                        : 'border-border hover:bg-card-hover'
                    )}
                  >
                    <span class="block font-mono text-xs text-neutral"
                      >${optionLocale}</span
                    >
                    <span class="block truncate text-sm"
                      >${getLocaleName(optionLocale)}</span
                    >
                  </button>`
              )}
            </div>`
        )}
        ${panel(
          { title: content.urlsTitle },
          html`<p class="mb-3 text-sm text-neutral">
              ${content.urlsDescription}
            </p>
            <code-block
              language="html"
              .code=${[
                ...visibleLocales.map(
                  (urlLocale) =>
                    `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
                ),
                ...(hiddenCount > 0
                  ? [`<!-- + ${hiddenCount} locales -->`]
                  : []),
              ].join('\n')}
              blockClass="leading-6 wrap-break-word whitespace-pre-wrap"
            ></code-block>`
        )}
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'locale-demo': LocaleDemo;
  }
}
