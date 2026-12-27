import { useSearchDoc } from '@intlayer/design-system/api';
import {
  Breadcrumb,
  type BreadcrumbLink,
} from '@intlayer/design-system/breadcrumb';
import { useSearch } from '@intlayer/design-system/hooks';
import { ArrowRight, Search } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { AutoSizedTextArea } from '@intlayer/design-system/text-area';
import type { DocMetadata } from '@intlayer/docs';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate } from '@tanstack/react-router';
import {
  type FC,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { getSearchableDocs } from './searchableDocs';
import { createDocSearchIndex, searchDocIndex } from './searchDocs';

const NO_DOCS: DocMetadata[] = [];

const SearchResultItem: FC<{
  doc: DocMetadata;
  onClickLink: () => void;
  isSelected: boolean;
}> = ({ doc, onClickLink, isSelected }) => {
  const { searchResultItemButton } = useIntlayer('doc-search-view');
  const itemRef = useRef<HTMLAnchorElement>(null);

  const breadcrumbLinks: BreadcrumbLink[] = doc.url
    .split('/')
    .slice(2)
    .map((path) => {
      return { text: path };
    });

  // Scroll into view when selected
  useEffect(() => {
    if (isSelected && itemRef.current) {
      itemRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [isSelected]);

  return (
    <Link
      ref={itemRef}
      label={searchResultItemButton.label.value}
      variant="hoverable"
      color="text"
      id={doc.url}
      to={doc.relativeUrl}
      className="w-full max-w-full"
      isActive={isSelected}
      onClick={onClickLink}
    >
      <div className="flex items-center justify-between gap-2 p-3 text-wrap">
        <div className="flex flex-1 flex-col gap-2 text-start">
          <strong className="text-base">{doc.title}</strong>
          <p className="text-sm text-muted-foreground">{doc.description}</p>
          <Breadcrumb links={breadcrumbLinks} className="text-xs opacity-30" />
        </div>
        <ArrowRight size={24} />
      </div>
    </Link>
  );
};

const SearchViewContent: FC<{
  onClickLink?: () => void;
  isOpen?: boolean;
}> = ({ onClickLink = () => {}, isOpen = false }) => {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const searchQueryParam = new URLSearchParams(location.search).get('search');
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [frontendResults, setFrontendResults] = useState<DocMetadata[]>([]);

  const { locale } = useLocale();
  // Metadata dictionaries are loaded on demand rather than bundled with the modal
  const { data: filesData = NO_DOCS } = useQuery({
    queryKey: ['searchable-docs', locale],
    queryFn: () => getSearchableDocs(locale),
    staleTime: Number.POSITIVE_INFINITY,
  });

  // Create a new Fuse instance with the options and documentation data
  const searchIndex = useMemo(
    () => createDocSearchIndex(filesData),
    [filesData]
  );

  const { search, setSearch } = useSearch({
    defaultValue: searchQueryParam,
    onClear: () => {
      setFrontendResults([]);
      setSelectedIndex(-1);
    },
    onSearch: (searchQuery: string) => {
      if (!searchIndex) return;

      setFrontendResults(searchDocIndex(searchIndex, searchQuery));
      setSelectedIndex(-1);
    },
  });
  const { data: searchDocData, isFetching } = useSearchDoc({
    input: search,
  });

  const { noContentText, searchInput } = useIntlayer('doc-search-view');

  // Handle backend search results: append to Fuse results, avoiding duplicates
  const results = useMemo(() => {
    if (!searchDocData?.data || !search) {
      return frontendResults;
    }

    // Without `returnContent`, the route answers doc keys
    const backendDocKeys = searchDocData.data.filter(
      (entry): entry is string => typeof entry === 'string'
    );
    const backendResults: DocMetadata[] = backendDocKeys
      .map((docKey) => filesData.find((doc) => doc.docKey === docKey))
      .filter((doc: DocMetadata | undefined): doc is DocMetadata =>
        Boolean(doc)
      );

    const combinedResults = [...frontendResults];
    const seenDocKeys = new Set(combinedResults.map((doc) => doc.docKey));

    backendResults.forEach((backendDoc) => {
      if (!seenDocKeys.has(backendDoc.docKey)) {
        combinedResults.push(backendDoc);
      }
    });

    return combinedResults;
  }, [searchDocData, search, frontendResults, filesData]);

  // Focus input when modal opens using setTimeout
  // This waits for the browser's paint cycle and the modal animation
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      timeout = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [isOpen]);

  // The input stays visible while the results scroll: a new search starts at the top
  useEffect(() => {
    if (resultsRef.current) resultsRef.current.scrollTop = 0;
  }, [search]);

  const handleNavigate = useCallback(
    (doc: DocMetadata) => {
      navigate({ to: doc.relativeUrl });
      onClickLink();
    },
    [navigate, onClickLink]
  );

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (results.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        e.preventDefault();
        const selectedDoc = results[selectedIndex];
        if (selectedDoc) {
          handleNavigate(selectedDoc);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [results, selectedIndex, handleNavigate]);

  const isNoResult = !isFetching && results.length === 0 && search.length > 0;

  return (
    <>
      <div className="relative flex w-full shrink-0 items-center gap-1">
        <Search />
        <AutoSizedTextArea
          name="search"
          placeholder={searchInput.placeholder.value}
          aria-label={searchInput.label.value}
          onChange={(e) => setSearch(e.target.value)}
          defaultValue={searchQueryParam ?? ''}
          className="m-3 border bg-text-opposite"
          ref={inputRef}
          rows={1}
        />
      </div>
      <ScrollFade
        ref={resultsRef}
        className="mt-4 flex min-h-0 flex-1 scroll-py-11 flex-col"
      >
        {isNoResult && (
          <p className="text-center text-sm text-muted-foreground">
            {noContentText}
          </p>
        )}
        {results.length > 0 && (
          <ul className="flex flex-col gap-10 pb-10">
            {results.map((result, index) => (
              <li key={result.url}>
                <SearchResultItem
                  doc={result}
                  onClickLink={onClickLink}
                  isSelected={index === selectedIndex}
                />
              </li>
            ))}
          </ul>
        )}
        <Loader isLoading={isFetching} />
      </ScrollFade>
    </>
  );
};

export const SearchView: FC<{
  onClickLink?: () => void;
  isOpen?: boolean;
}> = (props) => (
  <Suspense fallback={<Loader isLoading />}>
    <SearchViewContent {...props} />
  </Suspense>
);
