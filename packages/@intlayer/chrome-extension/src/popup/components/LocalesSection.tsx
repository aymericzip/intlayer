import { Button } from '@intlayer/design-system/button';
import { getLocalizedPages } from '@intlayer/engine/scan/detection';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useMemo } from 'preact/hooks';
import type {
  PageDetectionResult,
  RoutingDetection,
} from '../../detector/types';

/** How the page URL carries its locale, e.g. `/fr/`, `?lang=fr`, `fr.`. */
const getUrlLocaleMarker = ({
  strategy,
  urlLocale,
  searchParamName,
}: RoutingDetection): string | null => {
  if (!urlLocale) return null;
  if (strategy === 'prefix-all' || strategy === 'prefix-no-default') {
    return `/${urlLocale}/`;
  }
  if (strategy === 'search-params' && searchParamName) {
    return `?${searchParamName}=${urlLocale}`;
  }
  if (strategy === 'subdomain') return `${urlLocale}.`;
  return null;
};

const Code: FunctionComponent = ({ children }) => (
  <code
    dir="ltr"
    className="rounded-md bg-text/6 px-1.5 py-0.5 font-mono text-[11px] wrap-anywhere text-text"
  >
    {children}
  </code>
);

const Fact: FunctionComponent<{
  label: ComponentChildren;
  title?: string;
}> = ({ label, title, children }) => (
  <div className="flex flex-col gap-1.5" title={title}>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="m-0 flex flex-wrap items-center gap-1.5 text-text">
      {children}
    </dd>
  </div>
);

/**
 * Locales found on the page, each one opening its version of the page when
 * there is one, then how the site routes and stores the locale.
 */
export const LocalesSection: FunctionComponent<{
  detection: PageDetectionResult;
  onNavigate: (url: string) => void;
}> = ({ detection, onNavigate }) => {
  const { empty, noLocalizedPages, goTo } = useIntlayer('locales-section');
  const { routingTitle, defaultLocale, strategies } =
    useIntlayer('site-stack-section');
  const { detectedLocales, hreflangs, localeStorageEntries, routing, url } =
    detection;

  const localizedPages = useMemo(
    () => getLocalizedPages(hreflangs, url),
    [hreflangs, url]
  );
  const localesWithoutPage = detectedLocales.filter(
    (locale) =>
      !localizedPages.some(
        ({ hreflang }) => hreflang.toLowerCase() === locale.toLowerCase()
      )
  );
  const isRoutingDetected = routing.strategy !== 'unknown';
  const urlLocaleMarker = getUrlLocaleMarker(routing);
  const hasLocales = localizedPages.length + localesWithoutPage.length > 0;

  if (!hasLocales && !isRoutingDetected && localeStorageEntries.length === 0) {
    return <p className="m-0 text-muted-foreground">{empty}</p>;
  }

  return (
    <>
      {hasLocales && (
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {localizedPages.map(({ hreflang, url: pageUrl, isCurrent }) => (
            <li key={pageUrl}>
              <Button
                label={`${goTo.value} ${pageUrl}`}
                title={pageUrl}
                variant={isCurrent ? 'default' : 'fade'}
                color="text"
                size="sm"
                roundedSize="full"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => {
                  if (!isCurrent) onNavigate(pageUrl);
                }}
              >
                {hreflang}
              </Button>
            </li>
          ))}
          {localesWithoutPage.map((locale) => (
            <li
              key={locale}
              className="flex min-h-7 items-center rounded-full bg-text/6 px-3 text-xs text-muted-foreground"
            >
              {locale}
            </li>
          ))}
        </ul>
      )}
      {localizedPages.length === 0 && (
        <p className="m-0 text-xs text-muted-foreground">{noLocalizedPages}</p>
      )}

      {(isRoutingDetected || localeStorageEntries.length > 0) && (
        <dl className="m-0 flex flex-col gap-4">
          {isRoutingDetected && (
            <Fact label={routingTitle} title={routing.evidence}>
              <span>{strategies[routing.strategy]}</span>
              {urlLocaleMarker && <Code>{urlLocaleMarker}</Code>}
            </Fact>
          )}
          {isRoutingDetected && routing.defaultLocale && (
            <Fact label={defaultLocale}>
              <Code>{routing.defaultLocale}</Code>
            </Fact>
          )}
          {localeStorageEntries.map(({ source, name, value }) => (
            <Fact key={`${source}-${name}`} label={source}>
              <Code>
                {name}={value}
              </Code>
            </Fact>
          ))}
        </dl>
      )}
    </>
  );
};
