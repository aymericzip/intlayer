import {
  getHTMLTextDir,
  getLocaleLang,
  getLocaleName,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import { useIntlayer, useLocale, useLocaleStorage } from 'vanilla-intlayer';
import { codeBlock } from '../../components/ui/codeBlock';
import { defineAction, defineRegion, isBrowser } from '../../components/ui/dom';
import {
  cn,
  type HtmlValue,
  html,
  type SafeHtml,
} from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { switchLocale } from '../../router';

const fact = (label: HtmlValue, value: HtmlValue): SafeHtml =>
  html`<div
    class="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0"
  >
    <dt class="text-sm text-neutral">${label}</dt>
    <dd class="text-end font-mono text-sm">${value}</dd>
  </div>`;

/**
 * The locale saved by `setLocale` (cookie, localStorage). Storage only exists
 * in the browser: the pre-rendered page shows "nothing yet", then `mount`
 * renders the saved value.
 */
const storedLocaleRegion = defineRegion(
  'locale-stored',
  () => {
    const storedLocale = isBrowser
      ? useLocaleStorage().localeStorage
      : undefined;

    return html`${storedLocale ?? useIntlayer('locale-card').nothingStored}`;
  },
  { tagName: 'span' }
);

/** Saves the locale and moves to its URL, then the page renders again. */
const SWITCH_ACTION = defineAction('locale-demo:switch', (button) => {
  const locale = useLocale().availableLocales.find(
    (availableLocale) => availableLocale === button.dataset.locale
  );

  if (locale) switchLocale(locale);
});

/** Reads the current locale, switches it, and lists the localized URLs. */
export const renderLocaleDemo = (): SafeHtml => {
  const content = useIntlayer('locale-card');
  const { locale } = useLocale();
  // Path of the page without its locale prefix: the alternates are built from it
  const multilingualUrls = getMultilingualUrls('/');
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    localeMap(({ locale: urlLocale }) => urlLocale),
    locale
  );

  return html`<div class="grid gap-4 lg:grid-cols-2">
    ${panel({
      title: content.currentLocaleTitle,
      content: html`<dl>
        ${fact(content.facts.locale, locale)}
        ${fact(content.facts.ownName, getLocaleName(locale))}
        ${fact(content.facts.htmlLang, getLocaleLang(locale))}
        ${fact(content.facts.direction, getHTMLTextDir(locale))}
        ${fact(content.facts.stored, storedLocaleRegion.render())}
      </dl>`,
    })}

    <div class="grid gap-4">
      ${panel({
        title: content.switchTitle,
        content: html`<p class="mb-3 text-sm text-neutral">
            ${content.switchDescription}
          </p>
          <div
            class="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2"
          >
            ${visibleLocales.map(
              (optionLocale) =>
                html`<button
                  type="button"
                  lang="${optionLocale}"
                  data-click="${SWITCH_ACTION}"
                  data-locale="${optionLocale}"
                  class="${cn(
                    'cursor-pointer rounded-lg border px-3 py-2 text-start transition-colors',
                    optionLocale === locale
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:bg-card-hover'
                  )}"
                >
                  <span class="block font-mono text-xs text-neutral"
                    >${optionLocale}</span
                  >
                  <span class="block truncate text-sm"
                    >${getLocaleName(optionLocale)}</span
                  >
                </button>`
            )}
          </div>`,
      })}
      ${panel({
        title: content.urlsTitle,
        content: html`<p class="mb-3 text-sm text-neutral">
            ${content.urlsDescription}
          </p>
          ${codeBlock({
            language: 'html',
            code: [
              ...visibleLocales.map(
                (urlLocale) =>
                  `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
              ),
              ...(hiddenCount > 0 ? [`<!-- + ${hiddenCount} locales -->`] : []),
            ].join('\n'),
            className: 'leading-6 wrap-break-word whitespace-pre-wrap',
          })}`,
      })}
    </div>
  </div>`;
};

/** Shows the saved locale, read from the browser storage. */
export const mountLocaleDemo = (): void => storedLocaleRegion.refresh();
