import {
  getHTMLTextDir,
  getLocaleLang,
  getLocaleName,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale, useLocaleStorage } from 'react-intlayer';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { navigateToLocale } from '../../utils/localeNavigation';

const Fact: FC<{ label: ReactNode; children: ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0">
    <dt className="text-sm text-neutral">{label}</dt>
    <dd className="text-end font-mono text-sm">{children}</dd>
  </div>
);

/** Reads the current locale, switches it, and lists the localized URLs. */
const LocaleDemoContent: FC = () => {
  const content = useIntlayer('locale-card');
  // Persists the locale, then opens its pre-rendered page
  const { locale, setLocale } = useLocale({ onLocaleChange: navigateToLocale });
  const localeStorage = useLocaleStorage();
  const storedLocale = useBrowserValue(
    () => localeStorage.getLocale(),
    undefined
  );
  // Path of the page without its locale prefix: the alternates are built from it
  const multilingualUrls = getMultilingualUrls('/');
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    localeMap(({ locale: urlLocale }) => urlLocale),
    locale
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={content.currentLocaleTitle}>
        <dl>
          <Fact label={content.facts.locale}>{locale}</Fact>
          <Fact label={content.facts.ownName}>{getLocaleName(locale)}</Fact>
          <Fact label={content.facts.htmlLang}>{getLocaleLang(locale)}</Fact>
          <Fact label={content.facts.direction}>{getHTMLTextDir(locale)}</Fact>
          <Fact label={content.facts.stored}>
            {storedLocale ?? content.nothingStored}
          </Fact>
        </dl>
      </Panel>

      <div className="grid gap-4">
        <Panel title={content.switchTitle}>
          <p className="mb-3 text-sm text-neutral">
            {content.switchDescription}
          </p>
          {/* The first locales and the current one: the header lists them all */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
            {visibleLocales.map((optionLocale) => (
              <button
                key={optionLocale}
                type="button"
                lang={optionLocale}
                onClick={() => setLocale(optionLocale)}
                className={cn(
                  'cursor-pointer rounded-lg border px-3 py-2 text-start transition-colors',
                  optionLocale === locale
                    ? 'border-accent bg-accent/10'
                    : 'border-border hover:bg-card-hover'
                )}
              >
                <span className="block font-mono text-xs text-neutral">
                  {optionLocale}
                </span>
                <span className="block truncate text-sm">
                  {getLocaleName(optionLocale)}
                </span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel title={content.urlsTitle}>
          <p className="mb-3 text-sm text-neutral">{content.urlsDescription}</p>
          <CodeBlock
            language="html"
            code={[
              ...visibleLocales.map(
                (urlLocale) =>
                  `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
              ),
              ...(hiddenCount > 0 ? [`<!-- + ${hiddenCount} locales -->`] : []),
            ].join('\n')}
            className="leading-6 wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
      </div>
    </div>
  );
};

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const LocaleDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <LocaleDemoContent />
  </IntlayerIsland>
);
