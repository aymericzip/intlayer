import { App_Admin_Users_Path } from '@intlayer/design-system/routes';
import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AdminTabBar } from '#components/AdminTabBar';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { redirectIfSelfHosted } from '#utils/selfHosted';

export const Route = createFileRoute('/{-$locale}/_dashboard/_admin')({
  staticData: { accessRule: 'admin' },
  // The global admin panel is cloud-only
  beforeLoad: ({ params }) => redirectIfSelfHosted(params.locale),
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('admin-metadata', locale) };
  },
  staleTime: Infinity,
  head: ({ loaderData }) => {
    if (!loaderData) return {};

    const { content } = loaderData;

    return {
      title: content.metadata.title,
      meta: [
        {
          name: 'description',
          content: content.metadata.description,
        },
        {
          name: 'keywords',
          content: content.metadata.keywords.join(', '),
        },
      ],
    };
  },
  component: AdminLayout,
});

function AdminLayout() {
  const { navigation } = useIntlayer('admin-sidebar');

  const navigate = useLocalizedNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.endsWith('/admin')) {
      void navigate({ to: App_Admin_Users_Path });
    }
  }, [pathname, navigate]);

  return (
    <DashboardContentLayout title={navigation.management.title}>
      <AdminTabBar />
      <Outlet />
    </DashboardContentLayout>
  );
}
