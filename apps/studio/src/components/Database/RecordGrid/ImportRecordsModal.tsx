import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

/** How an import treats the records of the table (spec §10.1). */
export type ImportMode = 'upsert' | 'replace';

type ImportRecordsModalProps = {
  /** Records read from the file, `null` when the modal is closed. */
  recordCount: number | null;
  table: string;
  /** `replace` empties the table first: `databaseRecord:admin`. */
  canReplace: boolean;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: (mode: ImportMode) => void;
};

/**
 * Confirms the import of a JSON file: add or update the records, or replace
 * the whole table. Replacing asks for the name of the table first.
 */
export const ImportRecordsModal: FC<ImportRecordsModalProps> = ({
  recordCount,
  table,
  canReplace,
  isLoading,
  onClose,
  onConfirm,
}) => {
  const content = useIntlayer('database-import-modal');
  const [mode, setMode] = useState<ImportMode>('upsert');
  const isReplace = mode === 'replace';
  const choices: SwitchSelectorChoices<ImportMode> = [
    { content: content.upsert.value, value: 'upsert' },
    { content: content.replace.value, value: 'replace' },
  ];

  const close = () => {
    setMode('upsert');
    onClose();
  };

  return (
    <ConfirmModal
      isOpen={recordCount !== null}
      onClose={close}
      onConfirm={() => onConfirm(mode)}
      title={content.title(recordCount ?? 0)}
      confirmLabel={content.confirm.value}
      isDestructive={isReplace}
      isLoading={isLoading}
      typedConfirmations={
        isReplace ? [{ expected: table, label: content.typeTable }] : []
      }
    >
      <div className="flex flex-col gap-3">
        {canReplace && (
          <SwitchSelector
            choices={choices}
            value={mode}
            onChange={setMode}
            shape="squircle"
            size="sm"
            aria-label={content.modeLabel.value}
          />
        )}
        <p className="text-sm text-neutral">
          {isReplace ? content.replaceDescription : content.upsertDescription}
        </p>
      </div>
    </ConfirmModal>
  );
};
