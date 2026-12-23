import { Button } from '@intlayer/design-system/button';
import { SearchInput } from '@intlayer/design-system/input';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { cn } from '@intlayer/design-system/utils';
import { RefreshCw } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Path of a URL, or the URL itself when it cannot be parsed. */
const getPath = (url: string): string => URL.parse(url)?.pathname ?? url;

type PageListProps = {
  urls: string[];
  /** Page whose result is on screen. */
  activeUrl?: string;
  isLoading: boolean;
  onSelect: (url: string) => void;
  onRefresh: () => void;
};

/** Pages of the site, read from its sitemap, to scan one in a click. */
export const PageList: FC<PageListProps> = ({
  urls,
  activeUrl,
  isLoading,
  onSelect,
  onRefresh,
}) => {
  const {
    searchAriaLabel,
    searchPlaceholder,
    loadingUrls,
    noUrls,
    refreshLabel,
  } = useIntlayer('dashboard-localization-scanner');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const listedUrls = urls.filter((url) =>
    url.toLowerCase().includes(normalizedQuery)
  );

  return (
    <div className="flex shrink-0 flex-col border-neutral/20 px-2 pt-2 max-md:max-h-56 max-md:border-b md:w-64 md:border-e">
      <div className="flex items-center gap-1 p-2">
        <SearchInput
          aria-label={searchAriaLabel.value}
          placeholder={searchPlaceholder.value}
          onChange={(event) => setQuery(event.target.value)}
          value={query}
          size="sm"
          className="flex-1"
        />
        <Button
          Icon={RefreshCw}
          variant="hoverable"
          color="text"
          size="icon-sm"
          label={refreshLabel.value}
          disabled={isLoading}
          onClick={onRefresh}
          className={cn(isLoading && 'animate-spin motion-reduce:animate-none')}
        />
      </div>

      <ScrollFade className="min-h-0 flex-1">
        {listedUrls.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-neutral">
            {isLoading ? loadingUrls : noUrls}
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5 p-1">
            {listedUrls.map((url) => {
              const isActive = activeUrl === url;

              return (
                <li key={url}>
                  <Button
                    variant="hoverable"
                    color="text"
                    size="sm"
                    label={url}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelect(url)}
                    textAlign="left"
                    className={cn(
                      'group w-full rounded-lg',
                      isActive && 'bg-card'
                    )}
                    isFullWidth
                  >
                    <span
                      dir="ltr"
                      className={cn(
                        'block w-full max-w-full truncate text-start font-mono text-xs font-normal transition-colors group-hover:text-text',
                        isActive ? 'text-text' : 'text-neutral'
                      )}
                    >
                      {getPath(url)}
                    </span>
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </ScrollFade>
    </div>
  );
};
