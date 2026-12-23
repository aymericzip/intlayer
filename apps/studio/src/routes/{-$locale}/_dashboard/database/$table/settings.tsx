import { getAppDatabaseTableSettingsRoute } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { getDatabaseHead } from '#components/Database/databaseHead';
import { DatabaseLayout } from '#components/Database/DatabaseLayout';
import { TableSettingsSkeleton } from '#components/Database/DatabaseSkeletons';
import { SettingsPage } from '#components/Database/TableSettings/SettingsPage';
import { useTableDefinition } from '#components/Database/useTableDefinition';
import { PageError } from '#components/PageStates/PageStates';

export const Route = createFileRoute(
  '/{-$locale}/_dashboard/database/$table/settings'
)({
  component: DatabaseSettingsRoute,
  // Strings only: the dictionary holds functions (`insert()`), which the SSR
  // payload cannot serialize
  loader: async ({ params }) => {
    const { metadata } = await getIntlayer('database-settings', params.locale);

    return {
      metadata: { title: metadata.title, description: metadata.description },
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) =>
    loaderData
      ? getDatabaseHead(
          getAppDatabaseTableSettingsRoute(params.table),
          params.locale,
          {
            title: `${params.table} | ${loaderData.metadata.title}`,
            description: loaderData.metadata.description,
          }
        )
      : {},
});

function DatabaseSettingsRoute() {
  const { table: tableName } = Route.useParams();
  const { query, definition } = useTableDefinition(tableName);

  const renderContent = () => {
    if (query.isPending) return <TableSettingsSkeleton />;
    if (!definition) return <PageError onRetry={() => query.refetch()} />;

    return <SettingsPage key={tableName} definition={definition} />;
  };

  return (
    <DatabaseLayout table={tableName} section="settings">
      {renderContent()}
    </DatabaseLayout>
  );
}
