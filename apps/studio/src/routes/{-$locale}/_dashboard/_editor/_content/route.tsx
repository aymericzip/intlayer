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
import { cn } from '@intlayer/design-system/utils';
import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router';
import { getIntlayer, getLocalizedUrl, getPathWithoutLocale } from 'intlayer';
import { useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { EditorConfigurationProvider } from '#components/Dashboard/ContentDashboard/ConfigurationProvider.tsx';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { Editor } from '#components/Dashboard/Editor';
import { DictionaryLoaderDashboard } from '#components/Dashboard/Editor/DictionaryLoaderDashboard';
import { DictionaryLoaderRoute } from '#components/Dashboard/Editor/DictionaryLoaderRoute';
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
  const { pathname } = useLocation();
  const { locale } = Route.useParams();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  const isEditorActive = pathWithoutLocale.startsWith(
    App_Dashboard_Editor_Path
  );

  // We want to keep the editor alive once it has been mounted
  const [isEditorInitialized, setIsEditorInitialized] =
    useState(isEditorActive);

  useEffect(() => {
    if (isEditorActive) {
      setIsEditorInitialized(true);
    }
  }, [isEditorActive]);

  const isTagDetailPage = pathWithoutLocale.startsWith(
    `${App_Dashboard_Tags_Path}/`
  );

  const sectionLabels = [
    { path: App_Dashboard_Editor_Path, label: title },
    { path: App_Dashboard_Translate_Path, label: tabLabels.translate },
    { path: App_Dashboard_Dictionaries_Path, label: tabLabels.dictionaries },
    { path: App_Dashboard_Collections_Path, label: tabLabels.collections },
    { path: App_Dashboard_Variants_Path, label: tabLabels.variants },
    { path: App_Dashboard_Tags_Path, label: tabLabels.tags },
  ];

  const activeSection = sectionLabels.find(({ path }) =>
    pathWithoutLocale.startsWith(path)
  );

  const dynamicTitle = isTagDetailPage
    ? tagTitle
    : (activeSection?.label ?? title);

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
