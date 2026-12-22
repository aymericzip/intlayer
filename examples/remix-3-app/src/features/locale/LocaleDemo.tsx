import {
  getCookie,
  getHTMLTextDir,
  getLocaleFromStorageServer,
  getLocaleLang,
  getLocaleName,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle, RemixNode } from 'remix/component';
import { getContext } from 'remix/middleware/async-context';
import { getLocaleSwitch } from '../../components/layout/localeSwitch';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { LocaleLink } from './public/LocaleLink';

const Fact =
  (handle: Handle<{ label: RemixNode; children?: RemixNode }>) => () => (
    <div class="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0">
      <dt class="text-sm text-neutral">{handle.props.label}</dt>
      <dd class="text-end font-mono text-sm">{handle.props.children}</dd>
    </div>
  );

/** Locale saved in the cookie of the request, if any. */
const readStoredLocale = (): string | undefined => {
  const cookieHeader = getContext().request.headers.get('cookie') ?? undefined;

  return getLocaleFromStorageServer({
    getCookie: (name) => getCookie(name, cookieHeader),
  });
};

/**
 * Reads the locale of the request, links to the other locales, and lists the
 * localized URLs. Everything is computed on the server.
 */
export const LocaleDemo = (_handle: Handle) => () => {
  const content = useIntlayer('locale-card');
  const { locale } = useLocale();
  const { url } = getContext();
  // The path and query without the locale prefix
  const canonicalLocation = { pathname: url.pathname, search: url.search };
  const multilingualUrls = getMultilingualUrls('/');
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    localeMap(({ locale: urlLocale }) => urlLocale),
    locale
  );

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <Panel title={content.currentLocaleTitle}>
        <dl>
          <Fact label={content.facts.locale}>{locale}</Fact>
          <Fact label={content.facts.ownName}>{getLocaleName(locale)}</Fact>
          <Fact label={content.facts.htmlLang}>{getLocaleLang(locale)}</Fact>
          <Fact label={content.facts.direction}>{getHTMLTextDir(locale)}</Fact>
          <Fact label={content.facts.stored}>
            {readStoredLocale() ?? content.nothingStored}
          </Fact>
        </dl>
      </Panel>

      <div class="grid gap-4">
        <Panel title={content.switchTitle}>
          <p class="mb-3 text-sm text-neutral">{content.switchDescription}</p>
          {/* The first locales and the current one: the header lists them all */}
          <div class="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
            {visibleLocales.map((optionLocale) => (
              <LocaleLink
                key={optionLocale}
                locale={optionLocale}
                name={getLocaleName(optionLocale)}
                isCurrent={optionLocale === locale}
                {...getLocaleSwitch(canonicalLocation, optionLocale)}
              />
            ))}
          </div>
        </Panel>

        <Panel title={content.urlsTitle}>
          <p class="mb-3 text-sm text-neutral">{content.urlsDescription}</p>
          <CodeBlock
            language="html"
            code={[
              ...visibleLocales.map(
                (urlLocale) =>
                  `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
              ),
              ...(hiddenCount > 0 ? [`<!-- + ${hiddenCount} locales -->`] : []),
            ].join('\n')}
            class="leading-6 wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
      </div>
    </div>
  );
};
