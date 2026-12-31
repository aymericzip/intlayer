import type {
  DatabaseJobAPI,
  TranslationEstimateAPI,
} from '@intlayer/backend-contract/database';
import type { TableField } from '@intlayer/db/core';
import {
  useDeleteDatabaseRecord,
  useDeleteDatabaseRecords,
  useExportDatabaseRecords,
  useTranslateDatabaseRecords,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Download, Trash2, WandSparkles } from '@intlayer/design-system/icons';
import type { Locale } from '@intlayer/types/allLocales';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { useNumber } from 'react-intlayer/format';
import { downloadTextFile } from '#utils/downloadTextFile';
import { PermissionButton } from '../PermissionButton';
import { recordsToCsv, recordsToJson } from '../utils/recordsExport';
import { formatBytes } from '../utils/storage';

type BulkActionsProps = {
  table: string;
  selectedIds: string[];
  fields: TableField[];
  locales: Locale[];
  /** Quota reached: translation is disabled, deletion stays possible (UI-28). */
  isStorageFull: boolean;
  hasTranslatableFields: boolean;
  onDeleted: () => void;
  onJobStarted: (job: DatabaseJobAPI) => void;
};

/**
 * Actions on the selected records (UI-26): deletion with a confirmation
 * recalling their number, translation with an estimate of the AI credits and
 * of the added volume, export in JSON or CSV.
 */
export const BulkActions: FC<BulkActionsProps> = ({
  table,
  selectedIds,
  fields,
  locales,
  isStorageFull,
  hasTranslatableFields,
  onDeleted,
  onJobStarted,
}) => {
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const { bulkActions } = useIntlayer('database-records');
  const { actions } = useIntlayer('database-common');
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [estimate, setEstimate] = useState<TranslationEstimateAPI | null>(null);
  const deleteRecord = useDeleteDatabaseRecord();
  const deleteRecords = useDeleteDatabaseRecords();
  const translateRecords = useTranslateDatabaseRecords();
  const { track } = useTracker();
  const exportRecords = useExportDatabaseRecords();
  const count = selectedIds.length;

  if (count === 0) return null;

  const confirmDelete = async () => {
    const [firstId] = selectedIds;

    if (count === 1 && firstId) {
      await deleteRecord.mutateAsync({ table, recordId: firstId });
    } else {
      await deleteRecords.mutateAsync({ table, ids: selectedIds });
    }
    setIsDeleteOpen(false);
    onDeleted();
  };

  const requestEstimate = async () => {
    const result = await translateRecords.mutateAsync({
      table,
      recordIds: selectedIds,
      dryRun: true,
    });

    if (result.data) setEstimate(result.data.estimate);
  };

  const confirmTranslation = async () => {
    const result = await translateRecords.mutateAsync({
      table,
      recordIds: selectedIds,
    });

    track('database_records_translated');
    setEstimate(null);
    if (result.data?.job) onJobStarted(result.data.job);
  };

  const exportSelection = async (format: 'json' | 'csv') => {
    const result = await exportRecords.mutateAsync({ table, ids: selectedIds });
    const records = result.data?.records ?? [];

    if (format === 'json') {
      downloadTextFile(
        `${table}.json`,
        recordsToJson(records),
        'application/json'
      );
    } else {
      downloadTextFile(
        `${table}.csv`,
        recordsToCsv(records, fields, locales),
        'text/csv'
      );
    }
  };

  const isEstimateTooLarge = Boolean(
    estimate &&
    estimate.availableBytes !== null &&
    estimate.addedBytes > estimate.availableBytes
  );

  return (
    <div
      role="toolbar"
      aria-label={bulkActions.label.value}
      className="flex flex-wrap items-center gap-2 rounded-2xl bg-neutral/10 px-3 py-2 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl"
    >
      <span className="me-2 text-sm">{bulkActions.selected({ count })}</span>
      <PermissionButton
        permission={count > 1 ? 'databaseRecord:admin' : 'databaseRecord:write'}
        label={actions.delete.value}
        variant="outline"
        color="error"
        size="sm"
        Icon={Trash2}
        onClick={() => setIsDeleteOpen(true)}
      >
        {actions.delete}
      </PermissionButton>
      {hasTranslatableFields && (
        <PermissionButton
          permission="databaseRecord:write"
          isTranslationAction
          label={bulkActions.fill.value}
          variant="outline"
          color="neutral"
          size="sm"
          Icon={WandSparkles}
          disabled={isStorageFull}
          isLoading={translateRecords.isPending && !estimate}
          onClick={requestEstimate}
        >
          {bulkActions.fill}
        </PermissionButton>
      )}
      <Button
        label={bulkActions.exportJson.value}
        variant="outline"
        color="text"
        size="sm"
        Icon={Download}
        isLoading={exportRecords.isPending}
        onClick={() => exportSelection('json')}
      >
        {bulkActions.exportJson}
      </Button>
      <Button
        label={bulkActions.exportCsv.value}
        variant="outline"
        color="text"
        size="sm"
        Icon={Download}
        isLoading={exportRecords.isPending}
        onClick={() => exportSelection('csv')}
      >
        {bulkActions.exportCsv}
      </Button>

      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title={bulkActions.deleteTitle}
        confirmLabel={actions.delete.value}
        isDestructive
        isLoading={deleteRecord.isPending || deleteRecords.isPending}
      >
        <p className="text-sm">{bulkActions.deleteDescription(count)}</p>
      </ConfirmModal>

      <ConfirmModal
        isOpen={estimate !== null}
        onClose={() => setEstimate(null)}
        onConfirm={confirmTranslation}
        title={bulkActions.translateTitle}
        confirmLabel={bulkActions.fill.value}
        isLoading={translateRecords.isPending}
      >
        {estimate && (
          <div className="flex flex-col gap-2 text-sm">
            <p>
              {bulkActions.estimate({
                values: formatNumber(estimate.valueCount),
                records: formatNumber(estimate.recordCount),
                credits: formatNumber(estimate.aiCredits),
              })}
            </p>
            <p>
              {estimate.availableBytes === null
                ? bulkActions.addedVolume({
                    added: formatBytes(estimate.addedBytes, locale),
                  })
                : bulkActions.addedVolumeWithAvailable({
                    added: formatBytes(estimate.addedBytes, locale),
                    available: formatBytes(estimate.availableBytes, locale),
                  })}
            </p>
            {isEstimateTooLarge && (
              <p className="text-error">{bulkActions.notEnoughStorage}</p>
            )}
          </div>
        )}
      </ConfirmModal>
    </div>
  );
};
