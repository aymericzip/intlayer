import { Button } from '@intlayer/design-system/button';
import {
  App_Dashboard,
  App_Dashboard_Collections_Path,
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Editor,
  App_Dashboard_Editor_Path,
  App_Dashboard_Projects_Path,
  App_Dashboard_Tags_Path,
  App_Dashboard_Translate_Path,
  App_Dashboard_Variants_Path,
  Website_Domain,
} from '@intlayer/design-system/routes';
import { buildBreadcrumbsJsonLd } from '@intlayer/design-system/structured-data';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router';
import { getIntlayer, getLocalizedUrl, getPathWithoutLocale } from 'intlayer';
import { Book, Globe, Layers, PenTool, Shapes, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { EditorConfigurationProvider } from '#components/Dashboard/ContentDashboard/ConfigurationProvider.tsx';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { Editor } from '#components/Dashboard/Editor';
import { DictionaryLoaderDashboard } from '#components/Dashboard/Editor/DictionaryLoaderDashboard';
import { DictionaryLoaderRoute } from '#components/Dashboard/Editor/DictionaryLoaderRoute';
import { useDynamicDictionarySections } from '#hooks/useDynamicDictionarySections';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { validateAuth } from '#utils/auth';

// Fix: Updated the route ID to match the new file location
export const Route = createFileRoute('/{-$locale}/_dashboard/_editor/_content')(
  {
    beforeLoad: async ({ context, location, params }) => {
      const { locale } = params;
      await validateAuth({
        queryClient: context.queryClient,
        pathname: location.pathname,
        search: location.search,
        locale,
        accessRule: [
          'authenticated',
          'organization-required',
          'project-required',
        ],
        redirectionRoute: App_Dashboard_Projects_Path,
      });
    },
    component: EditorLayout,
    loader: async ({ params }) => {
      const { locale } = params;

      return {
        content: await getIntlayer('content-dashboard-page', locale),
      };
    },
    staleTime: Infinity,
    head: ({ params, loaderData }) => {
      if (!loaderData) return {};

      const { locale } = params;
      const { content } = loaderData;

      return {
        meta: [{ title: String(content.title) }],
        scripts: [
          {
            type: 'application/ld+json',
            children: JSON.stringify(
              buildBreadcrumbsJsonLd({
                breadcrumbs: [
                  {
                    name: 'Dashboard',
                    url: getLocalizedUrl(App_Dashboard, locale),
                  },
                  {
                    name: 'Editor',
                    url: getLocalizedUrl(App_Dashboard_Editor, locale),
                  },
                ],
                domain: Website_Domain,
              })
            ),
          },
        ],
      };
    },
  }
);

function EditorLayout() {
  const { title, tabItems: tabLabels } = useIntlayer('content-dashboard-page');
  const { title: tagTitle } = useIntlayer('tag-dashboard-page');
  const navigate = useLocalizedNavigate();
  const { pathname } = useLocation();
  const { locale } = Route.useParams();
  const { showCollections, showVariants, showTags } =
    useDynamicDictionarySections();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  /** Whether the current page belongs to the given section. */
  const isSectionActive = (sectionPath: string) =>
    pathWithoutLocale.startsWith(sectionPath);

  const isEditorActive = isSectionActive(App_Dashboard_Editor_Path);

  // We want to keep the editor alive once it has been mounted
  const [isEditorInitialized, setIsEditorInitialized] =
    useState(isEditorActive);

  useEffect(() => {
    if (isEditorActive) {
      setIsEditorInitialized(true);
    }
  }, [isEditorActive]);

  const tabItems = [
    {
      label: tabLabels.editor,
      value: App_Dashboard_Editor_Path,
      icon: PenTool,
    },
    {
      label: tabLabels.translate,
      value: App_Dashboard_Translate_Path,
      icon: Globe,
    },
    {
      label: tabLabels.dictionaries,
      value: App_Dashboard_Dictionaries_Path,
      icon: Book,
    },
    ...(showCollections || isSectionActive(App_Dashboard_Collections_Path)
      ? [
          {
            label: tabLabels.collections,
            value: App_Dashboard_Collections_Path,
            icon: Layers,
          },
        ]
      : []),
    ...(showVariants || isSectionActive(App_Dashboard_Variants_Path)
      ? [
          {
            label: tabLabels.variants,
            value: App_Dashboard_Variants_Path,
            icon: Shapes,
          },
        ]
      : []),
    ...(showTags || isSectionActive(App_Dashboard_Tags_Path)
      ? [
          {
            label: tabLabels.tags,
            value: App_Dashboard_Tags_Path,
            icon: Tag,
          },
        ]
      : []),
  ];

  const currentTabValue =
    tabItems.find((tab) => getPathWithoutLocale(pathname).startsWith(tab.value))
      ?.value ?? tabItems[0].value;

  const isTagDetailPage = getPathWithoutLocale(pathname).startsWith(
    `${App_Dashboard_Tags_Path}/`
  );

  const activeTab = tabItems.find((tab) =>
    getPathWithoutLocale(pathname).startsWith(tab.value)
  );

  const dynamicTitle = isTagDetailPage
    ? tagTitle
    : activeTab?.value === App_Dashboard_Editor_Path
      ? title
      : (activeTab?.label ?? title);

  return (
    <AuthenticationBarrier
      accessRule={[
        'authenticated',
        'organization-required',
        'project-required',
      ]}
      redirectionRoute={App_Dashboard_Projects_Path}
      locale={locale}
    >
      <DashboardContentLayout title={dynamicTitle}>
        <div className="flex w-full overflow-auto py-3 pe-3">
          <TabSelector
            className="ms-auto w-auto"
            selectedChoice={currentTabValue}
            tabs={tabItems.map(({ label, value, icon }) => (
              <Button
                key={value}
                label={label.value}
                Icon={icon}
                variant="link"
                color="text"
                onClick={() => navigate({ to: value })}
                type="button"
                className="text-text"
              >
                {label}
              </Button>
            ))}
            hoverable
            color="text"
            orientation="horizontal"
          />
        </div>
        <EditorConfigurationProvider>
          <DictionaryLoaderRoute />
          {isEditorInitialized && (
            <div
              className={cn(
                'flex size-full flex-1 flex-col items-center justify-center p-2',
                isEditorActive ? 'flex' : 'hidden'
              )}
            >
              <Editor
                DictionariesLoader={DictionaryLoaderDashboard}
                suppressEditionDrawer={!isEditorActive}
              />
            </div>
          )}
          <div
            className={cn(
              'relative size-auto flex-1 flex-col overflow-auto',
              !isEditorActive ? 'flex' : 'hidden'
            )}
          >
            <Outlet />
          </div>
        </EditorConfigurationProvider>
      </DashboardContentLayout>
    </AuthenticationBarrier>
  );
}
