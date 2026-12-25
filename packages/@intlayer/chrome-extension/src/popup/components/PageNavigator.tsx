import { Button } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useMemo, useState } from 'preact/hooks';
import type { SitemapPages } from '../../navigation/useSitemapPages';

/** Rendering thousands of sitemap rows would freeze the popup. */
const MAX_DISPLAYED_PAGES = 50;

/** Fuzzy search among the sitemap pages, opened in the inspected tab. */
export const PageNavigator: FunctionComponent<{
  currentUrl: string;
  sitemap: SitemapPages;
  onNavigate: (url: string) => void;
}> = ({ currentUrl, sitemap, onNavigate }) => {
  const { goTo, searchInput, loading, empty, noResults, error, pageCount } =
    useIntlayer('page-navigator');
  const [searchQuery, setSearchQuery] = useState('');

  const matchingPages = useMemo(
    () => sitemap.searchPages(searchQuery, MAX_DISPLAYED_PAGES),
    [sitemap.searchPages, searchQuery]
  );

  const renderSitemapState = () => {
    if (sitemap.status === 'loading') return loading;
    if (sitemap.status === 'error') return error;
    if (sitemap.status === 'loaded' && sitemap.pageCount === 0) return empty;
    if (sitemap.status === 'loaded' && matchingPages.length === 0) {
      return noResults;
    }

    return null;
  };

  const sitemapState = renderSitemapState();

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Input
        type="search"
        value={searchQuery}
        placeholder={searchInput.placeholder.value}
        aria-label={searchInput.ariaLabel.value}
        onFocus={sitemap.loadSitemap}
        onChange={(event) => {
          sitemap.loadSitemap();
          setSearchQuery(event.currentTarget.value);
        }}
      />

      {sitemapState && (
        <p role="status" className="m-0 text-xs text-muted-foreground">
          {sitemapState}
        </p>
      )}

      {matchingPages.length > 0 && (
        <>
          <ul className="m-0 flex max-h-60 list-none flex-col overflow-y-auto p-0">
            {matchingPages.map(({ url, path }) => (
              <li key={url}>
                <Button
                  label={`${goTo.value} ${url}`}
                  title={url}
                  variant="hoverable"
                  color="text"
                  size="sm"
                  isFullWidth
                  textAlign="left"
                  disabled={url === currentUrl}
                  onClick={() => onNavigate(url)}
                >
                  <span dir="ltr" className="block truncate font-mono">
                    {path}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
          <p className="m-0 text-xs text-muted-foreground">
            {pageCount({
              shown: matchingPages.length,
              total: sitemap.pageCount,
            })}
          </p>
        </>
      )}
    </div>
  );
};
