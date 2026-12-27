import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import {
  useDeleteDatabaseTable,
  useTruncateDatabaseTable,
} from '@intlayer/design-system/api';
import {
  ConfirmModal,
  type TypedConfirmation,
} from '@intlayer/design-system/confirm-modal';
import { Eraser, Trash2 } from '@intlayer/design-system/icons';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PermissionButton } from '../PermissionButton';
import { useDatabaseSession } from '../useDatabaseSession';

type BulkAction = 'truncate' | 'delete';

type TableBulkActionsProps = {
  /** Selected tables, in display order. */
  tables: DatabaseTableAPI[];
  /** Called once the action ran on every selected table. */
  onDone: () => void;
};

/**
 * Actions on the tables checked in the list, like the dictionary list:
 * empty them, or delete them when they are all archived.
 */
export const TableBulkActions: FC<TableBulkActionsProps> = ({
  tables,
  onDone,
}) => {
  const { bulk } = useIntlayer('database-tables-page').tableList;
  const { isProduction, environment } = useDatabaseSession();
  const truncateTable = useTruncateDatabaseTable();
  const deleteTable = useDeleteDatabaseTable();
  const [pendingAction, setPendingAction] = useState<BulkAction | null>(null);

  if (tables.length === 0) return null;

  const environmentName = environment?.name ?? 'production';
  const canDelete = tables.every((table) => table.status === 'archived');
  // The production environment asks for its name, as on a single table
  const typedConfirmations: TypedConfirmation[] = isProduction
    ? [{ expected: environmentName, label: bulk.typeEnvironment }]
    : [];

  const runAction = async (action: BulkAction) => {
    const mutation = action === 'delete' ? deleteTable : truncateTable;

    for (const table of tables) {
      await mutation.mutateAsync({
        table: table.name,
        confirmTable: table.name,
        ...(isProduction ? { confirmEnvironment: environmentName } : {}),
      });
    }
    setPendingAction(null);
    onDone();
  };

  return (
    <div className="flex items-center gap-2">
      <PermissionButton
        permission="databaseSchema:admin"
        label={bulk.truncate.value}
        variant="outline"
        color="error"
        Icon={Eraser}
        onClick={() => setPendingAction('truncate')}
      >
        {bulk.truncate} ({tables.length})
      </PermissionButton>
      <PermissionButton
        permission="databaseSchema:admin"
        label={bulk.delete.value}
        variant="outline"
        color="error"
        Icon={Trash2}
        disabled={!canDelete}
        hint={canDelete ? undefined : bulk.deleteOnlyArchived}
        onClick={() => setPendingAction('delete')}
      >
        {bulk.delete} ({tables.length})
      </PermissionButton>
      <ConfirmModal
        isOpen={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        onConfirm={() => (pendingAction ? runAction(pendingAction) : undefined)}
        title={
          pendingAction === 'delete' ? bulk.deleteTitle : bulk.truncateTitle
        }
        confirmLabel={
          pendingAction === 'delete' ? bulk.delete.value : bulk.truncate.value
        }
        isDestructive
        isLoading={truncateTable.isPending || deleteTable.isPending}
        typedConfirmations={typedConfirmations}
      >
        <p className="text-sm">
          {pendingAction === 'delete'
            ? bulk.deleteDescription
            : bulk.truncateDescription}
        </p>
        <ul className="flex flex-wrap gap-1 text-sm">
          {tables.map((table) => (
            <li key={table.name} dir="ltr" className="font-mono">
              {table.name}
            </li>
          ))}
        </ul>
      </ConfirmModal>
    </div>
  );
};
