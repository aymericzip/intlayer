import { getAppDatabaseTableSchemaRoute } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { getDatabaseHead } from '#components/Database/databaseHead';
import { DatabaseLayout } from '#components/Database/DatabaseLayout';
import { SchemaPageSkeleton } from '#components/Database/DatabaseSkeletons';
import { SchemaPage } from '#components/Database/TableSchema/SchemaPage';
import { useTableDefinition } from '#components/Database/useTableDefinition';
import { PageError } from '#components/PageStates/PageStates';

export const Route = createFileRoute(
  '/{-$locale}/_dashboard/database/$table/schema'
)({
  component: DatabaseSchemaRoute,
  // Strings only: the dictionary holds functions (`insert()`), which the SSR
  // payload cannot serialize
  loader: async ({ params }) => {
    const { metadata } = await getIntlayer('database-schema', params.locale);

    return {
      metadata: { title: metadata.title, description: metadata.description },
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) =>
    loaderData
      ? getDatabaseHead(
          getAppDatabaseTableSchemaRoute(params.table),
          params.locale,
          {
            title: `${params.table} | ${loaderData.metadata.title}`,
            description: loaderData.metadata.description,
          }
        )
      : {},
});

function DatabaseSchemaRoute() {
  const { table: tableName } = Route.useParams();
  const { query, definition } = useTableDefinition(tableName);

  const renderContent = () => {
    if (query.isPending) return <SchemaPageSkeleton />;
    if (!definition) return <PageError onRetry={() => query.refetch()} />;

    return <SchemaPage key={tableName} definition={definition} />;
  };

  return (
    <DatabaseLayout table={tableName} section="schema">
      {renderContent()}
    </DatabaseLayout>
  );
}
