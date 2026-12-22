import type { IncomingReferenceGroupAPI } from '@intlayer/backend-contract/database';
import {
  useDeleteDatabaseRecord,
  useGetDatabaseRecordReferences,
} from '@intlayer/design-system/api';
import { getAppDatabaseRecordRoute } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';
import { Link } from '#components/Link/Link';
import { PageLoading } from '#components/PageStates/PageStates';

/** Effect of the deletion on the referencing records (spec §4.6). */
export type DeletionImpact = {
  /** `restrict` references: the deletion is refused. */
  blockingGroups: IncomingReferenceGroupAPI[];
  /** Records deleted with it (`cascade`). */
  cascadeCount: number;
  /** Records whose reference is removed (`unlink`). */
  unlinkCount: number;
};

/**
 * Sums the effect of deleting a record from its incoming references.
 *
 * @param groups - Incoming references, by table and field.
 */
export const getDeletionImpact = (
  groups: IncomingReferenceGroupAPI[]
): DeletionImpact => ({
  blockingGroups: groups.filter(
    (group) => group.onDelete === 'restrict' && group.count > 0
  ),
  cascadeCount: groups
    .filter((group) => group.onDelete === 'cascade')
    .reduce((total, group) => total + group.count, 0),
  unlinkCount: groups
    .filter((group) => group.onDelete === 'unlink')
    .reduce((total, group) => total + group.count, 0),
});

type DeleteRecordModalProps = {
  table: string;
  recordId: string;
  isOpen: boolean;
  onClose: () => void;
  onDeleted: () => void;
};

/**
 * Confirmation of a deletion with the "Referenced by" panel (UI-40): the
 * incoming references by table, and the effect of `onDelete`, either the
 * blocking records or the number of records deleted and detached.
 */
export const DeleteRecordModal: FC<DeleteRecordModalProps> = ({
  table,
  recordId,
  isOpen,
  onClose,
  onDeleted,
}) => {
  const { locale } = useLocale();
  const { deleteRecord: content } = useIntlayer('database-record-form');
  const { actions } = useIntlayer('database-common');
  const referencesQuery = useGetDatabaseRecordReferences(table, recordId, {
    enabled: isOpen,
  });
  const deleteRecord = useDeleteDatabaseRecord();
  const groups = referencesQuery.data?.data?.references ?? [];
  const impact = getDeletionImpact(groups);
  const numberFormat = new Intl.NumberFormat(locale);
  const isBlocked = impact.blockingGroups.length > 0;

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={async () => {
        if (isBlocked) return;
        await deleteRecord.mutateAsync({ table, recordId });
        onDeleted();
      }}
      title={content.title}
      confirmLabel={actions.delete.value}
      isDestructive
      isLoading={deleteRecord.isPending}
      isConfirmDisabled={isBlocked || referencesQuery.isPending}
    >
      {referencesQuery.isPending ? (
        <PageLoading />
      ) : (
        <div className="flex flex-col gap-3 text-sm">
          <section aria-label={content.referencedBy.value}>
            <h3 className="font-medium">{content.referencedBy}</h3>
            {groups.length === 0 ? (
              <p className="text-neutral">{content.noReference}</p>
            ) : (
              <ul className="mt-1 flex flex-col gap-1">
                {groups.map((group) => (
                  <li key={`${group.table}.${group.field}`}>
                    <span dir="ltr">
                      {group.table}.{group.field}
                    </span>{' '}
                    {numberFormat.format(group.count)}{' '}
                    <span className="text-neutral">
                      ({content.onDeleteLabels[group.onDelete]})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {isBlocked ? (
            <div className="flex flex-col gap-1 text-error">
              <p>{content.blocked}</p>
              <ul className="flex flex-col gap-1">
                {impact.blockingGroups.flatMap((group) =>
                  group.recordIds.map((referencingId) => (
                    <li key={`${group.table}-${referencingId}`}>
                      <Link
                        to={getAppDatabaseRecordRoute(
                          group.table,
                          referencingId
                        )}
                        label={referencingId}
                        color="error"
                        underlined
                      >
                        <span dir="ltr">
                          {group.table}/{referencingId}
                        </span>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ) : (
            <p>
              {content.impact({
                cascade: numberFormat.format(impact.cascadeCount),
                unlink: numberFormat.format(impact.unlinkCount),
              })}
            </p>
          )}
        </div>
      )}
    </ConfirmModal>
  );
};
