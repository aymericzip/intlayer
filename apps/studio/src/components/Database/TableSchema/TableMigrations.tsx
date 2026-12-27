import type { DatabaseMigrationAPI } from '@intlayer/backend-contract/database';
import {
  useControlDatabaseMigration,
  useGetDatabaseMigrations,
} from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { Pause, Play, Undo2 } from '@intlayer/design-system/icons';
import { CodeBlock } from '@intlayer/design-system/ide';
import { getAppDatabaseRecordRoute } from '@intlayer/design-system/routes';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import { CopyableId } from '../CopyableId';
import { SchemaHistorySkeleton } from '../DatabaseSkeletons';
import { PermissionButton } from '../PermissionButton';
import { ProgressBar } from '../ProgressBar';
import { useDatabaseSession } from '../useDatabaseSession';

/** Command running the migrations written as a function (spec §5.5.3). */
const MIGRATE_COMMAND = 'npx intlayer db migrate';

type MigrationItemProps = { migration: DatabaseMigrationAPI };

/**
 * A schema migration: progress, documents processed, documents in failure;
 * paused and resumed (UI-61).
 */
const MigrationItem: FC<MigrationItemProps> = ({ migration }) => {
  const { locale } = useLocale();
  const { migrations: content } = useIntlayer('database-schema');
  const { actions } = useIntlayer('database-common');
  const controlMigration = useControlDatabaseMigration();
  const { isProduction } = useDatabaseSession();
  const [isRevertOpen, setIsRevertOpen] = useState(false);
  const numberFormat = new Intl.NumberFormat(locale);
  const isFunction = migration.kind === 'function';
  const isFinished =
    migration.status === 'done' || migration.status === 'failed';
  // A function runs on the user's machine: the CMS shows the command instead
  const nextAction = isFunction
    ? null
    : migration.status === 'running'
      ? 'pause'
      : migration.status === 'paused'
        ? 'resume'
        : migration.status === 'pending'
          ? 'run'
          : null;
  // Reverting is for iterating outside production (spec §5.6)
  const canRevert =
    !isProduction &&
    !isFunction &&
    migration.status === 'done' &&
    Boolean(migration.migrationId) &&
    !migration.migrationId?.endsWith('.revert');

  return (
    <Container
      roundedSize="xl"
      border
      borderColor="neutral"
      padding="md"
      gap="sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium">
          <span dir="ltr">{formatFieldLabel(migration.table)}</span> v
          {migration.fromVersion} → v{migration.toVersion}
        </span>
        <span>{content.statuses[migration.status]}</span>
      </div>
      {(migration.migrationId || migration.description) && (
        <div className="flex flex-col gap-0.5 text-xs text-neutral">
          {migration.migrationId && (
            <span dir="ltr" className="font-mono">
              {migration.migrationId}
            </span>
          )}
          {migration.description && <span>{migration.description}</span>}
        </div>
      )}
      <ProgressBar
        processed={migration.processed}
        total={migration.total}
        label={formatFieldLabel(migration.table)}
      />
      <span className="text-xs text-neutral">
        {content.progress({
          processed: numberFormat.format(migration.processed),
          total: numberFormat.format(migration.total),
        })}
      </span>
      {isFunction && !isFinished && (
        <div className="flex flex-col gap-1">
          <p className="text-sm text-neutral">{content.functionPending}</p>
          <CodeBlock lang="bash">{MIGRATE_COMMAND}</CodeBlock>
        </div>
      )}
      {canRevert && (
        <>
          <PermissionButton
            permission="databaseSchema:admin"
            label={content.revert.value}
            variant="outline"
            color="text"
            size="sm"
            className="self-start"
            Icon={Undo2}
            onClick={() => setIsRevertOpen(true)}
          >
            {content.revert}
          </PermissionButton>
          <ConfirmModal
            isOpen={isRevertOpen}
            onClose={() => setIsRevertOpen(false)}
            onConfirm={() =>
              controlMigration.mutate(
                { migrationId: migration.id, action: 'revert' },
                { onSuccess: () => setIsRevertOpen(false) }
              )
            }
            title={content.revertTitle}
            confirmLabel={content.revert.value}
            isDestructive
            isLoading={controlMigration.isPending}
          >
            <p className="text-sm text-neutral">{content.revertDescription}</p>
          </ConfirmModal>
        </>
      )}
      {nextAction && (
        <PermissionButton
          permission="databaseSchema:write"
          label={actions[nextAction].value}
          variant="outline"
          color="text"
          size="sm"
          className="self-start"
          Icon={nextAction === 'pause' ? Pause : Play}
          isLoading={controlMigration.isPending}
          onClick={() =>
            controlMigration.mutate({
              migrationId: migration.id,
              action: nextAction,
            })
          }
        >
          {actions[nextAction]}
        </PermissionButton>
      )}
      {migration.failures.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm text-error">
            {content.failures({ count: String(migration.failures.length) })}
          </summary>
          <ul className="mt-2 flex flex-col gap-1 text-xs">
            {migration.failures.map((failure) => (
              <li
                key={`${failure.recordId ?? ''}-${failure.reason}`}
                className="flex flex-wrap gap-2"
              >
                {failure.recordId && (
                  <Link
                    to={getAppDatabaseRecordRoute(
                      migration.table,
                      failure.recordId
                    )}
                    label={failure.recordId}
                    color="text"
                    underlined
                  >
                    <CopyableId id={failure.recordId} />
                  </Link>
                )}
                <span className="text-neutral">{failure.reason}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Container>
  );
};

type TableMigrationsProps = { table: string };

/**
 * Schema migrations of a table in the session environment (UI-61): progress,
 * paused and resumed, records in failure. The environment is the one of the
 * dashboard navbar.
 */
export const TableMigrations: FC<TableMigrationsProps> = ({ table }) => {
  const { migrations: content } = useIntlayer('database-schema');
  const migrationsQuery = useGetDatabaseMigrations({ table });
  const migrations = migrationsQuery.data?.data?.migrations ?? [];

  return (
    <section className="flex flex-col gap-3" aria-label={content.title.value}>
      <h2 className="text-lg font-semibold">{content.title}</h2>
      {migrationsQuery.isPending ? (
        <SchemaHistorySkeleton />
      ) : migrationsQuery.isError ? (
        <PageError size="sm" onRetry={() => migrationsQuery.refetch()} />
      ) : migrations.length === 0 ? (
        <EmptyState size="sm" glyph="clock" title={content.empty} />
      ) : (
        <div className="flex flex-col gap-2">
          {migrations.map((migration) => (
            <MigrationItem key={migration.id} migration={migration} />
          ))}
        </div>
      )}
    </section>
  );
};
