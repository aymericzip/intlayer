import type {
  DatabaseJobAPI,
  TableVariantSummaryAPI,
} from '@intlayer/backend-contract/database';
import {
  useDeleteDatabaseTable,
  useGetDatabaseTableVariants,
  useRunDatabaseTableVariantAction,
  useTruncateDatabaseTable,
} from '@intlayer/design-system/api';
import {
  ConfirmModal,
  type TypedConfirmation,
} from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import {
  ArrowUpToLine,
  Trash2,
  Layers,
  TriangleAlert,
} from '@intlayer/design-system/icons';
import { App_Dashboard_Database_Path } from '@intlayer/design-system/routes';
import { Td, Th, Tr } from '@intlayer/design-system/table';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { SettingsCard } from '#components/Dashboard/SettingsSectionLayout/SettingsCard';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { LinkedFlagBlock } from '#components/Experiments/LinkedFlagBlock';
import { SkeletonText } from '#components/Skeleton';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { DatabaseTable } from '../DatabaseTable';
import { JobProgress } from '../JobProgress';
import { PermissionButton } from '../PermissionButton';
import { useDatabaseSession } from '../useDatabaseSession';
import type { TableDefinitionState } from '../useTableDefinition';
import { formatVariantLabel } from '../utils/variantFields';
import { VariantLabel } from '../VariantLabel';

type SectionProps = { definition: TableDefinitionState };

/** Action of the end of an A/B test on the whole table. */
type PendingVariantAction = {
  summary: TableVariantSummaryAPI;
  action: 'promote' | 'delete';
};

/**
 * Variants of the table with their number of records (UI-72). Ending an A/B
 * test applies a variant to every base record, or deletes it everywhere, as
 * a background job.
 */
const TableVariantsSection: FC<SectionProps> = ({ definition }) => {
  const { locale } = useLocale();
  const { variants: content } = useIntlayer('database-settings');
  const { table } = definition;
  const variantsQuery = useGetDatabaseTableVariants(table.name);
  const runAction = useRunDatabaseTableVariantAction();
  const [pendingAction, setPendingAction] =
    useState<PendingVariantAction | null>(null);
  const [jobs, setJobs] = useState<DatabaseJobAPI[]>([]);
  const numberFormat = new Intl.NumberFormat(locale);
  const summaries = variantsQuery.data?.data?.variants ?? [];

  return (
    <section className="flex flex-col gap-3" aria-label={content.title.value}>
      <h2 className="flex items-center gap-2 text-lg font-medium">
        <Layers className="size-5" aria-hidden />
        {content.title}
      </h2>
      {jobs.map((job) => (
        <JobProgress key={job.id} job={job} />
      ))}
      {variantsQuery.isPending ? (
        <SkeletonText lines={3} />
      ) : summaries.length === 0 ? (
        <EmptyState size="sm" glyph="layers" title={content.empty} />
      ) : (
        <div className="overflow-x-auto">
          <DatabaseTable>
            <thead>
              <tr>
                <Th scope="col">{content.variant}</Th>
                <Th scope="col">{content.records}</Th>
                <Th scope="col">{content.actions}</Th>
              </tr>
            </thead>
            <tbody>
              {summaries.map((summary) => (
                <Tr key={summary.variantKey}>
                  <Td>
                    <VariantLabel variant={summary.variant} />
                  </Td>
                  <Td>{numberFormat.format(summary.recordCount)}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <PermissionButton
                        permission="databaseRecord:admin"
                        label={content.applyToBase.value}
                        variant="outline"
                        color="text"
                        size="sm"
                        Icon={ArrowUpToLine}
                        onClick={() =>
                          setPendingAction({ summary, action: 'promote' })
                        }
                      >
                        {content.applyToBase}
                      </PermissionButton>
                      <PermissionButton
                        permission="databaseRecord:admin"
                        label={content.delete.value}
                        variant="outline"
                        color="error"
                        size="sm"
                        Icon={Trash2}
                        onClick={() =>
                          setPendingAction({ summary, action: 'delete' })
                        }
                      >
                        {content.delete}
                      </PermissionButton>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </DatabaseTable>
        </div>
      )}
      <ConfirmModal
        isOpen={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        onConfirm={async () => {
          if (!pendingAction) return;

          const result = await runAction.mutateAsync({
            table: table.name,
            variantKey: pendingAction.summary.variantKey,
            action: pendingAction.action,
            confirmVariantKey: pendingAction.summary.variantKey,
          });
          const job = result.data?.job;

          if (job) setJobs((previousJobs) => [job, ...previousJobs]);
          setPendingAction(null);
        }}
        title={
          pendingAction?.action === 'delete'
            ? content.deleteTitle
            : content.applyToBaseTitle
        }
        confirmLabel={
          pendingAction?.action === 'delete'
            ? content.delete.value
            : content.applyToBase.value
        }
        isDestructive
        isLoading={runAction.isPending}
        typedConfirmations={
          pendingAction
            ? [
                {
                  // The label, never the `sha256:` key of an object variant
                  expected: formatVariantLabel(pendingAction.summary.variant),
                  label: content.typeVariant,
                },
              ]
            : []
        }
      >
        {pendingAction && (
          <p className="text-sm">
            {content.actionDescription({
              count: numberFormat.format(pendingAction.summary.recordCount),
            })}
          </p>
        )}
      </ConfirmModal>
    </section>
  );
};

/**
 * Destructive actions (UI-71): emptying the table and deleting an archived
 * one. Both need the table name typed, plus the environment name in
 * production.
 */
const DangerZone: FC<SectionProps> = ({ definition }) => {
  const { dangerZone: content } = useIntlayer('database-settings');
  const { table } = definition;
  const navigate = useLocalizedNavigate();
  const { isProduction, environment } = useDatabaseSession();
  const truncateTable = useTruncateDatabaseTable();
  const deleteTable = useDeleteDatabaseTable();
  const [pendingAction, setPendingAction] = useState<
    'truncate' | 'delete' | null
  >(null);
  const environmentName = environment?.name ?? 'production';
  const typedConfirmations: TypedConfirmation[] = [
    { expected: table.name, label: content.typeTable },
    ...(isProduction
      ? [{ expected: environmentName, label: content.typeEnvironment }]
      : []),
  ];
  const confirmation = {
    table: table.name,
    confirmTable: table.name,
    ...(isProduction ? { confirmEnvironment: environmentName } : {}),
  };

  return (
    <Container
      roundedSize="3xl"
      transparency="lg"
      border
      borderColor="error"
      padding="md"
      gap="md"
      aria-label={content.title.value}
    >
      <h2 className="flex items-center gap-2 text-lg font-medium text-error">
        <TriangleAlert className="size-5" aria-hidden />
        {content.title}
      </h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">{content.truncateDescription}</p>
        <PermissionButton
          permission="databaseSchema:admin"
          label={content.truncate.value}
          variant="outline"
          color="error"
          size="sm"
          onClick={() => setPendingAction('truncate')}
        >
          {content.truncate}
        </PermissionButton>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          {table.status === 'archived'
            ? content.deleteDescription
            : content.deleteOnlyArchived}
        </p>
        <PermissionButton
          permission="databaseSchema:admin"
          label={content.delete.value}
          variant="outline"
          color="error"
          size="sm"
          disabled={table.status !== 'archived'}
          onClick={() => setPendingAction('delete')}
        >
          {content.delete}
        </PermissionButton>
      </div>
      <ConfirmModal
        isOpen={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        onConfirm={async () => {
          if (pendingAction === 'truncate') {
            await truncateTable.mutateAsync(confirmation);
          } else {
            await deleteTable.mutateAsync(confirmation);
            await navigate({ to: App_Dashboard_Database_Path });
          }
          setPendingAction(null);
        }}
        title={
          pendingAction === 'delete'
            ? content.deleteTitle
            : content.truncateTitle
        }
        confirmLabel={
          pendingAction === 'delete'
            ? content.delete.value
            : content.truncate.value
        }
        isDestructive
        isLoading={truncateTable.isPending || deleteTable.isPending}
        typedConfirmations={typedConfirmations}
      />
    </Container>
  );
};

type SettingsPageProps = { definition: TableDefinitionState };

/** Settings of a table (UI-71, UI-72). */
export const SettingsPage: FC<SettingsPageProps> = ({ definition }) => {
  const { table } = definition;
  const variantsQuery = useGetDatabaseTableVariants(table.name, {
    enabled: table.options.variants.enabled,
  });
  // The variants section only shows once the table has a variant
  const hasVariants =
    table.options.variants.enabled &&
    (variantsQuery.data?.data?.variants.length ?? 0) > 0;

  const variantNames = (variantsQuery.data?.data?.variants ?? []).flatMap(
    (summary) => (typeof summary.variant === 'string' ? [summary.variant] : [])
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      {table.options.variants.enabled && (
        <SettingsCard>
          <LinkedFlagBlock
            target={{ type: 'table', name: table.name }}
            variantNames={variantNames}
          />
        </SettingsCard>
      )}
      {hasVariants && (
        <SettingsCard>
          <TableVariantsSection definition={definition} />
        </SettingsCard>
      )}
      <DangerZone definition={definition} />
    </div>
  );
};
