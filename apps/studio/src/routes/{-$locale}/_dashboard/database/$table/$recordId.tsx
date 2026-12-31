import { getAppDatabaseRecordRoute } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { getDatabaseHead } from '#components/Database/databaseHead';
import { DatabaseLayout } from '#components/Database/DatabaseLayout';
import { RecordFormSkeleton } from '#components/Database/DatabaseSkeletons';
import { RecordFormPage } from '#components/Database/RecordForm/RecordFormPage';
import { useTableDefinition } from '#components/Database/useTableDefinition';
import { PageError } from '#components/PageStates/PageStates';

export const Route = createFileRoute(
  '/{-$locale}/_dashboard/database/$table/$recordId'
)({
  component: DatabaseRecordRoute,
  // Strings only: the dictionary holds functions (`insert()`), which the SSR
  // payload cannot serialize
  loader: async ({ params }) => {
    const { metadata } = await getIntlayer(
      'database-record-form',
      params.locale
    );

    return {
      metadata: { title: metadata.title, description: metadata.description },
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) =>
    loaderData
      ? getDatabaseHead(
          getAppDatabaseRecordRoute(params.table, params.recordId),
          params.locale,
          {
            title: `${params.table} | ${loaderData.metadata.title}`,
            description: loaderData.metadata.description,
          }
        )
      : {},
});

function DatabaseRecordRoute() {
  const { table: tableName, recordId } = Route.useParams();
  const { query, definition } = useTableDefinition(tableName);

  const renderContent = () => {
    if (query.isPending) return <RecordFormSkeleton />;
    if (!definition) return <PageError onRetry={() => query.refetch()} />;

    return (
      <RecordFormPage
        key={`${tableName}/${recordId}`}
        definition={definition}
        recordId={recordId}
      />
    );
  };

  return (
    <DatabaseLayout table={tableName} section="records" isRecord>
      {renderContent()}
    </DatabaseLayout>
  );
}
