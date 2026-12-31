/* oxlint-disable jsx-a11y/label-has-associated-control -- form labels are custom components */
'use client';

import type { EnvironmentAPI } from '@intlayer/backend-contract/project';
import {
  useAddEnvironment,
  useDeleteEnvironment,
  useMigrateEnvironment,
  useResetToProductionEnvironment,
  useSelectEnvironment,
  useSession,
  useUpdateEnvironment,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { FormButton } from '@intlayer/design-system/form';
import {
  ArrowRight,
  Pencil,
  Plus,
  Trash2,
} from '@intlayer/design-system/icons';
import { Checkbox, Input, Radio } from '@intlayer/design-system/input';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { Select } from '@intlayer/design-system/select';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { isSettingsAdmin } from '#components/Dashboard/SettingsSectionLayout/settingsSections';
import { SettingsHeader, SettingsRows } from '../../SettingsSectionLayout';
import { getDisplayedUrl } from '../projectUrl';
import { EnvironmentURLModal } from './EnvironmentURLModal';

const PRODUCTION_SENTINEL_ID = 'production';

type EnvironmentEntry = {
  id: string;
  name: string;
  isDefault: boolean;
  isVirtual: boolean;
  /** URL of its own, none when it uses the one of the project. */
  applicationURL?: string;
};

const buildEnvironmentEntries = (
  projectEnvironments: EnvironmentAPI[]
): EnvironmentEntry[] => {
  const defaultEnvironment = projectEnvironments.find((env) => env.isDefault);
  const nonDefaultEnvironments = projectEnvironments.filter(
    (env) => !env.isDefault
  );

  const productionEntry: EnvironmentEntry = defaultEnvironment
    ? {
        id: String(defaultEnvironment.id),
        name: defaultEnvironment.name,
        isDefault: true,
        isVirtual: defaultEnvironment.id === PRODUCTION_SENTINEL_ID,
      }
    : {
        id: PRODUCTION_SENTINEL_ID,
        name: 'production',
        isDefault: true,
        isVirtual: true,
      };

  return [
    productionEntry,
    ...nonDefaultEnvironments.map((env) => ({
      id: String(env.id),
      name: env.name,
      isDefault: false,
      isVirtual: false,
      applicationURL: env.configuration?.editor?.applicationURL,
    })),
  ];
};

type MigrateModalState = { sourceId: string; targetId: string } | null;

export const EnvironmentsForm: FC = () => {
  const content = useIntlayer('environments-form');

  const { session } = useSession();
  const { project, environment: activeEnvironment } = session ?? {};
  const isProjectAdmin = isSettingsAdmin('project', session?.roles);
  const projectEnvironments: EnvironmentAPI[] = (project?.environments ??
    []) as any[];
  const environmentEntries = buildEnvironmentEntries(projectEnvironments);

  const { mutate: addEnvironment, isPending: isAdding } = useAddEnvironment();
  const { mutate: deleteEnvironment, isPending: isDeleting } =
    useDeleteEnvironment();
  const { mutate: updateEnvironment, isPending: isUpdating } =
    useUpdateEnvironment();
  const { mutate: selectEnvironment, isPending: isSelectingEnvironment } =
    useSelectEnvironment();
  const { mutate: resetToProduction, isPending: isResettingToProduction } =
    useResetToProductionEnvironment();
  const { mutate: migrateEnvironment, isPending: isMigrating } =
    useMigrateEnvironment();

  const isSelecting = isSelectingEnvironment || isResettingToProduction;

  // The default environment comes first. It has an id of its own once stored in
  // the project, but the session can also refer to it with none.
  const [defaultEntry] = environmentEntries;
  const activeEntryId =
    activeEnvironment && !activeEnvironment.isDefault
      ? String(activeEnvironment.id)
      : defaultEntry.id;
  const hasSeveralEnvironments = environmentEntries.length > 1;

  const [newEnvironmentName, setNewEnvironmentName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [environmentToDelete, setEnvironmentToDelete] =
    useState<EnvironmentEntry | null>(null);
  const [environmentToEdit, setEnvironmentToEdit] =
    useState<EnvironmentEntry | null>(null);
  const [migrateModal, setMigrateModal] = useState<MigrateModalState>(null);
  const [migrateStrategy, setMigrateStrategy] = useState<
    'overwrite' | 'fill-missing'
  >('fill-missing');
  const [migrateContent, setMigrateContent] = useState(true);
  const [migrateConfiguration, setMigrateConfiguration] = useState(false);
  const [migrateDatabase, setMigrateDatabase] = useState(false);
  // Copying tables and records needs both permissions (spec §10.2.2)
  const canMigrateDatabase =
    (session?.permissions?.includes('databaseSchema:write') &&
      session.permissions.includes('databaseRecord:write')) ??
    false;

  const toggleAddForm = () => {
    setShowAddForm((isShown) => !isShown);
    setNewEnvironmentName('');
    setValidationError(null);
  };

  const handleSelectEntry = (entry: EnvironmentEntry) => {
    if (entry.id === activeEntryId || isSelecting) return;
    if (entry.isDefault) {
      resetToProduction();
    } else {
      selectEnvironment(entry.id);
    }
  };

  const handleDeleteEnvironment = () => {
    if (!environmentToDelete) return;

    deleteEnvironment(environmentToDelete.id, {
      onSettled: () => setEnvironmentToDelete(null),
    });
  };

  const handleSaveApplicationURL = (applicationURL: string | undefined) => {
    if (!environmentToEdit) return;

    const configuration = projectEnvironments.find(
      ({ id }) => String(id) === environmentToEdit.id
    )?.configuration;

    updateEnvironment(
      {
        environmentId: environmentToEdit.id,
        // The configuration is replaced as a whole
        configuration: {
          ...configuration,
          editor: {
            ...configuration?.editor,
            applicationURL,
            // Without its own URL, the environment uses those of the project
            ...(!applicationURL && { otherApplicationURLs: undefined }),
          },
        },
      },
      { onSuccess: () => setEnvironmentToEdit(null) }
    );
  };

  const handleAddEnvironment = () => {
    const trimmed = newEnvironmentName.trim().replace(/\s+/g, '_');

    if (!trimmed) return;

    if (trimmed.toLowerCase() === 'production') {
      setValidationError(content.cannotCreateAnEnvironmentNamed.value);
      return;
    }
    const nameAlreadyExists = projectEnvironments.some(
      (env) => env.name.toLowerCase() === trimmed.toLowerCase()
    );

    if (nameAlreadyExists) {
      setValidationError(
        content.anEnvironmentNamedTrimmedAlready({ trimmed: trimmed }).value
      );
      return;
    }
    setValidationError(null);
    addEnvironment(
      { name: trimmed },
      {
        onSuccess: () => {
          setNewEnvironmentName('');
          setShowAddForm(false);
        },
      }
    );
  };

  const handleCloseMigrateModal = () => setMigrateModal(null);

  const handleMigrate = () => {
    if (!migrateModal) return;
    migrateEnvironment(
      {
        sourceEnvironmentId: migrateModal.sourceId,
        targetEnvironmentId: migrateModal.targetId,
        strategy: migrateStrategy,
        migrateContent,
        migrateConfiguration,
        migrateDatabase: canMigrateDatabase && migrateDatabase,
      },
      { onSuccess: handleCloseMigrateModal }
    );
  };

  const migrateSourceEntry = migrateModal
    ? environmentEntries.find((e) => e.id === migrateModal.sourceId)
    : null;
  const migrateTargetEntry = migrateModal
    ? environmentEntries.find((e) => e.id === migrateModal.targetId)
    : null;

  return (
    <div className="flex flex-col gap-4">
      <SettingsHeader
        title={content.title}
        actions={
          <>
            {hasSeveralEnvironments && (
              <Button
                variant="hoverable"
                color="text"
                size="sm"
                Icon={ArrowRight}
                label={content.migrateModal.migrateContentButton.value}
                onClick={() =>
                  setMigrateModal({
                    sourceId: defaultEntry.id,
                    targetId: environmentEntries[1].id,
                  })
                }
                disabled={!isProjectAdmin}
              >
                {content.migrateModal.title}
              </Button>
            )}
            <Button
              variant="outline"
              color="text"
              size="sm"
              Icon={Plus}
              label={content.addButton.label.value}
              aria-expanded={showAddForm}
              onClick={toggleAddForm}
              disabled={!isProjectAdmin}
            >
              {content.addButton.label}
            </Button>
          </>
        }
      />

      <SettingsRows>
        {environmentEntries.map((entry) => {
          const isActive = entry.id === activeEntryId;
          const name = (
            <>
              <span className="text-sm font-medium">{entry.name}</span>
              {entry.isDefault && (
                <Tag roundedSize="full" size="xs">
                  {content.defaultBadge}
                </Tag>
              )}
              {entry.applicationURL && (
                <bdi dir="ltr" className="truncate text-sm text-neutral">
                  {getDisplayedUrl(entry.applicationURL)}
                </bdi>
              )}
            </>
          );

          return (
            <div
              key={entry.id}
              className="flex min-h-12 items-center justify-between gap-3 py-2"
            >
              {/* A single environment leaves nothing to switch to */}
              {hasSeveralEnvironments ? (
                <label
                  className={cn(
                    'flex min-w-0 flex-1 items-center gap-3',
                    !isActive && 'cursor-pointer'
                  )}
                  title={
                    isActive
                      ? undefined
                      : content.switchButton({ name: entry.name }).value
                  }
                >
                  <Radio
                    name="active-environment"
                    color="text"
                    size="sm"
                    checked={isActive}
                    onChange={() => handleSelectEntry(entry)}
                    disabled={isSelecting}
                  />
                  {name}
                </label>
              ) : (
                <div className="flex min-w-0 items-center gap-3">{name}</div>
              )}

              {!entry.isDefault && (
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="hoverable"
                    color="text"
                    size="icon-sm"
                    Icon={Pencil}
                    label={content.editUrl({ name: entry.name }).value}
                    onClick={() => setEnvironmentToEdit(entry)}
                    disabled={!isProjectAdmin}
                  />
                  <Button
                    variant="hoverable"
                    color="text"
                    className="hover:text-error"
                    size="icon-sm"
                    Icon={Trash2}
                    label={content.deleteName({ name: entry.name }).value}
                    onClick={() => setEnvironmentToDelete(entry)}
                    disabled={!isProjectAdmin || isDeleting}
                  />
                </div>
              )}
            </div>
          );
        })}
      </SettingsRows>

      {environmentToEdit && (
        <EnvironmentURLModal
          environmentName={environmentToEdit.name}
          applicationURL={environmentToEdit.applicationURL}
          projectURL={project?.configuration?.editor?.applicationURL}
          isSaving={isUpdating}
          onSave={handleSaveApplicationURL}
          onClose={() => setEnvironmentToEdit(null)}
        />
      )}

      <ConfirmModal
        isOpen={environmentToDelete !== null}
        onClose={() => setEnvironmentToDelete(null)}
        onConfirm={handleDeleteEnvironment}
        title={content.deleteName({ name: environmentToDelete?.name ?? '' })}
        description={content.deleteDescription}
        confirmLabel={
          content.deleteName({ name: environmentToDelete?.name ?? '' }).value
        }
        isDestructive
        isSensitive
        isLoading={isDeleting}
      />

      {showAddForm && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Input
              type="text"
              value={newEnvironmentName}
              onChange={(e) => {
                setNewEnvironmentName(e.target.value.replace(/\s+/g, '_'));
                if (validationError) setValidationError(null);
              }}
              placeholder={content.newEnvPlaceholder.value}
              onKeyDown={(e) => e.key === 'Enter' && handleAddEnvironment()}
              autoFocus
            />
            <Button
              variant="outline"
              color="text"
              size="sm"
              onClick={handleAddEnvironment}
              isLoading={isAdding}
              label={content.createButton.value}
            >
              {content.createButton}
            </Button>
          </div>
          {validationError && (
            <span className="text-xs font-medium text-error">
              {validationError}
            </span>
          )}
          <div className="text-xs text-neutral">{content.matches}</div>
        </div>
      )}

      <Modal
        isOpen={!!migrateModal}
        onClose={handleCloseMigrateModal}
        title={content.migrateContentBetweenEnvironments}
        padding="md"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-xs font-medium text-neutral/70">
                {content.from}
              </span>
              <Select
                value={migrateModal?.sourceId ?? ''}
                onValueChange={(value) =>
                  setMigrateModal((prev) =>
                    prev ? { ...prev, sourceId: value } : prev
                  )
                }
              >
                <Select.Trigger className="w-full">
                  <Select.Value
                    placeholder={
                      content.migrateModal.selectSourcePlaceholder.value
                    }
                  />
                </Select.Trigger>
                <Select.Content>
                  {environmentEntries
                    .filter((e) => e.id !== migrateModal?.targetId)
                    .map((entry) => (
                      <Select.Item key={entry.id} value={entry.id}>
                        {entry.name}
                        {entry.isDefault ? ' (default)' : ''}
                      </Select.Item>
                    ))}
                </Select.Content>
              </Select>
            </div>

            <ArrowRight className="mt-5 size-4 shrink-0 rtl-mirror-icons text-text/60" />

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-xs font-medium text-neutral/70">
                {content.to}
              </span>
              <Select
                value={migrateModal?.targetId ?? ''}
                onValueChange={(value) =>
                  setMigrateModal((prev) =>
                    prev ? { ...prev, targetId: value } : prev
                  )
                }
              >
                <Select.Trigger className="w-full">
                  <Select.Value
                    placeholder={
                      content.migrateModal.selectTargetPlaceholder.value
                    }
                  />
                </Select.Trigger>
                <Select.Content>
                  {environmentEntries
                    .filter((e) => e.id !== migrateModal?.sourceId)
                    .map((entry) => (
                      <Select.Item key={entry.id} value={entry.id}>
                        {entry.name}
                        {entry.isDefault ? ' (default)' : ''}
                      </Select.Item>
                    ))}
                </Select.Content>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                type="checkbox"
                name="migrate-content"
                checked={migrateContent}
                onChange={(e) => setMigrateContent(e.target.checked)}
                className="accent-text"
              />
              {content.dictionaryContent}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                type="checkbox"
                name="migrate-configuration"
                checked={migrateConfiguration}
                onChange={(e) => setMigrateConfiguration(e.target.checked)}
                className="accent-text"
              />
              {content.configuration}
            </label>
            {canMigrateDatabase && (
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <Checkbox
                  type="checkbox"
                  name="migrate-database"
                  checked={migrateDatabase}
                  onChange={(e) => setMigrateDatabase(e.target.checked)}
                  className="accent-text"
                />
                {content.databaseContent}
              </label>
            )}
          </div>

          {migrateModal?.targetId && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                {content.migrateModal.strategyLabel}{' '}
                <strong>
                  {migrateTargetEntry?.name ?? migrateModal.targetId}
                </strong>
                :
              </span>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <Radio
                  name="migrate-strategy"
                  size="sm"
                  checked={migrateStrategy === 'fill-missing'}
                  onChange={() => setMigrateStrategy('fill-missing')}
                />
                {content.migrateModal.fillMissing}
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <Radio
                  name="migrate-strategy"
                  size="sm"
                  checked={migrateStrategy === 'overwrite'}
                  onChange={() => setMigrateStrategy('overwrite')}
                />
                {content.migrateModal.overwrite}
              </label>
            </div>
          )}

          {migrateModal?.sourceId && migrateModal.targetId && (
            <p className="text-xs text-neutral/70">
              {content.copiesAllDictionariesFrom}{' '}
              <strong>{migrateSourceEntry?.name}</strong> into{' '}
              <strong>{migrateTargetEntry?.name}</strong>.
            </p>
          )}

          <ModalActions className="mt-2">
            <FormButton
              type="submit"
              color="text"
              label={content.runMigration.value}
              onClick={handleMigrate}
              isLoading={isMigrating}
              disabled={
                !migrateModal?.sourceId ||
                !migrateModal?.targetId ||
                !(migrateContent || migrateConfiguration || migrateDatabase)
              }
              Icon={ArrowRight}
            >
              {content.migrateModal.title}
            </FormButton>
          </ModalActions>
        </div>
      </Modal>
    </div>
  );
};
