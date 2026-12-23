import type { JSX } from '@solidjs/web';
import {
  getHTMLTextDir,
  getLocaleLang,
  getLocaleName,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import { useIntlayer, useLocaleStorage } from 'solid-intlayer';
import { type Component, createMemo } from 'solid-js';
import { useLocaleSwitch } from '../../components/layout/useLocaleSwitch';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { getVisibleLocales } from '../../components/ui/visibleLocales';

const Fact: Component<{ label: JSX.Element; children: JSX.Element }> = (
  props
) => (
  <div class="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0">
    <dt class="text-sm text-neutral">{props.label}</dt>
    <dd class="text-end font-mono text-sm">{props.children}</dd>
  </div>
);

/** Reads the current locale, switches it, and lists the localized URLs. */
export const LocaleDemo: Component = () => {
  const content = useIntlayer('locale-card');
  const { locale, setLocale } = useLocaleSwitch();
  const localeStorage = useLocaleStorage();
  const storedLocale = useBrowserValue(
    () => localeStorage().getLocale(),
    undefined
  );
  // Path of the page without its locale prefix: the alternates are built from it
  const multilingualUrls = getMultilingualUrls('/');
  // A memo: computed once in the body, the list would miss locale changes
  const visibleLocaleList = createMemo(() =>
    getVisibleLocales(
      localeMap(({ locale: urlLocale }) => urlLocale),
      locale()
    )
  );

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <Panel title={content.currentLocaleTitle}>
        <dl>
          <Fact label={content.facts.locale}>{locale()}</Fact>
          <Fact label={content.facts.ownName}>{getLocaleName(locale())}</Fact>
          <Fact label={content.facts.htmlLang}>{getLocaleLang(locale())}</Fact>
          <Fact label={content.facts.direction}>
            {getHTMLTextDir(locale())}
          </Fact>
          <Fact label={content.facts.stored}>
            {storedLocale() ?? content.nothingStored}
          </Fact>
        </dl>
      </Panel>

      <div class="grid gap-4">
        <Panel title={content.switchTitle}>
          <p class="mb-3 text-sm text-neutral">{content.switchDescription}</p>
          {/* The first locales and the current one: the header lists them all */}
          <div class="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
            {visibleLocaleList().visibleLocales.map((optionLocale) => (
              <button
                type="button"
                lang={optionLocale}
                onClick={() => setLocale(optionLocale)}
                class={cn(
                  'cursor-pointer rounded-lg border px-3 py-2 text-start transition-colors',
                  optionLocale === locale()
                    ? 'border-accent bg-accent/10'
                    : 'border-border hover:bg-card-hover'
                )}
              >
                <span class="block font-mono text-xs text-neutral">
                  {optionLocale}
                </span>
                <span class="block truncate text-sm">
                  {getLocaleName(optionLocale)}
                </span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel title={content.urlsTitle}>
          <p class="mb-3 text-sm text-neutral">{content.urlsDescription}</p>
          <CodeBlock
            language="html"
            code={[
              ...visibleLocaleList().visibleLocales.map(
                (urlLocale) =>
                  `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
              ),
              ...(visibleLocaleList().hiddenCount > 0
                ? [`<!-- + ${visibleLocaleList().hiddenCount} locales -->`]
                : []),
            ].join('\n')}
            class="leading-6 wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
      </div>
    </div>
  );
};
