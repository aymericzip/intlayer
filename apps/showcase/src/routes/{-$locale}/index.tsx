import { Button } from '@intlayer/design-system/button';
import { useSearch } from '@intlayer/design-system/hooks';
import {
  NumberItemsSelector,
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import {
  Showcase_Root_Path,
  Website_Home,
} from '@intlayer/design-system/routes';
import { SquareGlyph } from '@intlayer/design-system/square-glyph';
import { buildBreadcrumbsJsonLd } from '@intlayer/design-system/structured-data';
import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer, getLocalizedUrl } from 'intlayer';
import { useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FiltersBar } from '#/components/FiltersBar';
import { ProjectCard } from '#/components/ProjectCard';
import { ProjectCardSkeleton } from '#/components/ProjectCardSkeleton';
import { ShowcaseHeader } from '#/components/ShowcaseHeader';
import { useSearchParamState } from '#/hooks/useSearchParamState';
import { useGetShowcaseProjects } from '#/hooks/useShowcaseProjects';
import { getOgImageUrl } from '#/lib/site';
import { getAbsoluteUrl, getHreflangLinks } from '#/utils/seo';

type ProjectSearchParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  selectedUseCases?: string[];
  isOpenSource?: boolean;
};

export const Route = createFileRoute('/{-$locale}/')({
  component: App,
  validateSearch: (search: Record<string, unknown>): ProjectSearchParams => {
    const result: ProjectSearchParams = {};

    if (search.page !== undefined) result.page = Number(search.page);

    if (search.pageSize !== undefined)
      result.pageSize = Number(search.pageSize);

    if (search.search !== undefined) result.search = String(search.search);

    if (search.selectedUseCases !== undefined) {
      result.selectedUseCases = Array.isArray(search.selectedUseCases)
        ? search.selectedUseCases.map(String)
        : typeof search.selectedUseCases === 'string'
          ? [search.selectedUseCases]
          : [];
    }

    if (search.isOpenSource !== undefined) {
      result.isOpenSource =
        search.isOpenSource === 'true' || search.isOpenSource === true;
    }
    return result;
  },
  head: async ({ params }) => {
    const { locale } = params;
    const path = Showcase_Root_Path;
    const content = await getIntlayer('showcase-index', locale);

    const canonicalUrl = getAbsoluteUrl(path, locale);
    const ogImage = getOgImageUrl({
      title: content.metadata.openGraph.title,
      locale,
    });

    return {
      links: [
        { rel: 'canonical', href: canonicalUrl },
        ...getHreflangLinks(path),
      ],
      meta: [
        { title: content.metadata.title },
        { name: 'description', content: content.metadata.description },
        {
          name: 'keywords',
          content: content.metadata.keywords.join(', '),
        },
        { property: 'og:title', content: content.metadata.openGraph.title },
        { property: 'og:description', content: content.metadata.description },
        { property: 'og:url', content: canonicalUrl },
        { property: 'og:image', content: ogImage },
        { name: 'twitter:image', content: ogImage },
        { name: 'twitter:title', content: content.metadata.title },
        { name: 'twitter:description', content: content.metadata.description },
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            buildBreadcrumbsJsonLd({
              breadcrumbs: [
                {
                  name: 'Intlayer',
                  url: getLocalizedUrl(Website_Home, locale),
                },
                {
                  name: 'Showcase',
                  url: getAbsoluteUrl(Showcase_Root_Path, locale),
                },
              ],
            })
          ),
        },
      ],
    };
  },
});

function App() {
  const content = useIntlayer('showcase-index');
  const { params, setParam, setParams } = useSearchParamState({
    page: { type: 'number', fallbackValue: 1 },
    pageSize: { type: 'number', fallbackValue: 20 },
    search: { type: 'string' },
    selectedUseCases: { type: 'stringArray' },
    isOpenSource: { type: 'boolean' },
  });

  const { search, setSearch } = useSearch({
    minChars: 2,
    defaultValue: params.search ?? '',
  });

  useEffect(() => {
    setSearch(params.search ?? '');
  }, [params.search, setSearch]);

  const { data: response, isPending } = useGetShowcaseProjects({
    page: params.page,
    pageSize: params.pageSize,
    search: search,
    selectedUseCases: params.selectedUseCases,
    isOpenSource: params.isOpenSource,
  });

  const projects = response?.data ?? [];
  const totalItems = response?.total_items ?? 0;
  const totalPages = response?.total_pages ?? 1;

  const isFiltering =
    search !== '' || params.selectedUseCases.length > 0 || params.isOpenSource;

  const clearFilters = () => {
    setSearch('');
    setParams({
      search: '',
      selectedUseCases: [],
      isOpenSource: false,
      page: 1,
    });
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 md:px-6">
      <ShowcaseHeader />

      <FiltersBar
        searchQuery={params.search ?? ''}
        onSearchChange={(query) => {
          setSearch(query);
          setParams({ search: query, page: 1 });
        }}
        selectedUseCases={params.selectedUseCases}
        onUseCasesChange={(cases) => {
          setParams({ selectedUseCases: cases, page: 1 });
        }}
        isOpenSource={params.isOpenSource}
        onOpenSourceChange={(isOpen) => {
          setParams({ isOpenSource: isOpen, page: 1 });
        }}
      />

      <div className="py-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isPending ? (
            Array.from({ length: 6 }, (_, i) => (
              <ProjectCardSkeleton key={`skeleton-${i}`} />
            ))
          ) : projects.length > 0 ? (
            projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center gap-6 py-20 text-center">
              <SquareGlyph name="building" />
              <p className="max-w-xl text-lg font-medium text-balance text-text">
                {isFiltering
                  ? content.showcase.noProjectsWithFilters
                  : content.showcase.noProjects}
              </p>
              {isFiltering && (
                <Button
                  variant="outline"
                  roundedSize="full"
                  color="text"
                  onClick={clearFilters}
                  label={content.showcase.clearFilters.value}
                >
                  {content.showcase.clearFilters}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {totalItems > 0 && (
        <div className="mt-4 mb-16 flex w-full flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <ShowingResultsNumberItems
              currentPage={params.page}
              pageSize={params.pageSize}
              totalItems={totalItems}
            />
            <NumberItemsSelector
              value={params.pageSize.toString()}
              onValueChange={(val) => {
                setParams({ pageSize: Number(val), page: 1 });
              }}
            />
          </div>
          <Pagination
            currentPage={params.page}
            totalPages={totalPages}
            onPageChange={(newPage) => {
              setParam('page', newPage);
            }}
          />
        </div>
      )}
    </main>
  );
}
