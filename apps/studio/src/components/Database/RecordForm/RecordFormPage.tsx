import type {
  DatabaseJobAPI,
  DatabaseVariantAPI,
} from '@intlayer/backend-contract/database';
import { DEFAULT_VARIANT, type PlainObject } from '@intlayer/db/core';
import {
  useGetDatabaseRecord,
  useGetDatabaseRecordVariants,
  useInsertDatabaseRecords,
  useTranslateDatabaseRecords,
  useUpdateDatabaseRecord,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import {
  Plus,
  Save,
  WandSparkles,
  Trash2,
  X,
} from '@intlayer/design-system/icons';
import {
  LocaleSwitcherContent,
  LocaleSwitcherContentProvider,
} from '@intlayer/design-system/locale-switcher-content-drop-down';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { Locale } from '@intlayer/types/allLocales';
import { useBlocker } from '@tanstack/react-router';
import { type FC, useEffect, useMemo, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { SidebarPinButton } from '#components/Dashboard/SidebarPinButton/SidebarPinButton';
import { PageError } from '#components/PageStates/PageStates';
import {
  getRecordSidebarEntry,
  useDatabaseRecordSidebar,
} from '#hooks/useDatabaseRecordSidebar';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { CopyableId } from '../CopyableId';
import { RecordFormSkeleton } from '../DatabaseSkeletons';
import { DatabaseTabs, databaseTabClassName } from '../DatabaseTabs';
import { JobProgress } from '../JobProgress';
import { PermissionButton } from '../PermissionButton';
import { TranslationStatusLegend } from '../TranslationStatusBadge';
import { useDatabaseSession } from '../useDatabaseSession';
import type { TableDefinitionState } from '../useTableDefinition';
import { getFieldLockReason } from '../utils/databaseAccess';
import { getFormFields } from '../utils/formFields';
import {
  applyFieldEdit,
  getNewRecordData,
  getRequestErrorPayload,
  mergeRecordEdits,
  type RecordEdits,
  removeSavedEdits,
} from '../utils/recordEdits';
import {
  formatCellText,
  formatRecordTitle,
  getDisplayFieldPath,
  resolveCellValue,
} from '../utils/tableFields';
import {
  getAutoFillTarget,
  previewTranslatableEdit,
  type TranslatableEditPreview,
} from '../utils/translationPreview';
import {
  type RecordIssues,
  validateRecordData,
} from '../utils/validateRecordData';
import { getProtectedVariantFields } from '../utils/variantFields';
import { VariantLabel } from '../VariantLabel';
import { DeleteRecordModal } from './DeleteRecordModal';
import { FieldControl } from './FieldControl';
import { FieldFocusButton } from './FieldRow';
import { type DraftVariant, NewVariantForm } from './NewVariantForm';
import { RECORD_FOOTER_CLASS_NAME } from './recordFooterClassName';
import {
  RecordFormContext,
  type RecordFormContextValue,
} from './RecordFormContext';
import { VariantEditor } from './VariantEditor';

/** Identifier of the new record in the URL. */
export const NEW_RECORD_ID = 'new';

/** Tab of the base record. */
const BASE_TAB = DEFAULT_VARIANT;

/** Search params of the form: the open tab is part of the URL (UI-04). */
const formSearchParams = {
  field: { type: 'string', fallbackValue: '' },
  locale: { type: 'stringArray' },
  fieldLocale: { type: 'string', fallbackValue: '' },
  variant: { type: 'string', fallbackValue: '' },
  tab: { type: 'string', fallbackValue: '' },
} as const;

type RecordFormPageProps = {
  definition: TableDefinitionState;
  recordId: string;
};

/** Fields that receive typed text, unlike pickers and switches. */
const TEXT_FIELD_SELECTOR = [
  'textarea:not(:disabled)',
  'input:not(:disabled):is([type="text"], [type="number"], [type="url"], [type="email"], :not([type]))',
].join(',');

/**
 * Form of a record, generated from the JSON Schema (UI-30 to UI-43): browser
 * validation, locale tabs and statuses, conflict detection, unsaved changes,
 * retranslation, deletion with incoming references, and variant tabs.
 */
export const RecordFormPage: FC<RecordFormPageProps> = ({
  definition,
  recordId,
}) => {
  const { table, fields } = definition;
  const isNew = recordId === NEW_RECORD_ID;
  const { locale: displayLocale } = useLocale();
  const content = useIntlayer('database-record-form');
  const { actions, navigation } = useIntlayer('database-common');
  const navigate = useLocalizedNavigate();
  const { session, can, getActionLock, locales, defaultLocale } =
    useDatabaseSession();
  const { params, setParam, setParams } = useSearchParamState(formSearchParams);
  const formFields = useMemo(
    () => getFormFields(table.jsonSchema),
    [table.jsonSchema]
  );

  const [edits, setEdits] = useState<RecordEdits>({});
  const [issues, setIssues] = useState<RecordIssues>({});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!Object.keys(issues).length) return;
    const invalidField = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"]:not(:disabled)'
    );
    invalidField?.focus();
    invalidField?.scrollIntoView?.({ block: 'center' });
  }, [issues, params.field]);
  // A new record is ready to be typed
  useEffect(() => {
    if (!isNew) return;
    formRef.current
      ?.querySelector<HTMLElement>(TEXT_FIELD_SELECTOR)
      ?.focus({ preventScroll: true });
  }, [isNew]);
  const [isConflict, setIsConflict] = useState(false);
  const [isStaleConfirmOpen, setIsStaleConfirmOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [jobs, setJobs] = useState<DatabaseJobAPI[]>([]);
  const [addingVariant, setAddingVariant] = useState(false);
  const [draftVariants, setDraftVariants] = useState<DraftVariant[]>([]);

  const recordQuery = useGetDatabaseRecord(
    table.name,
    recordId,
    { withTranslationStatus: 'true' },
    // Refreshed by the hook while translations are pending (UI-36)
    { enabled: !isNew && can('databaseRecord:read') }
  );
  const savedRecord = recordQuery.data?.data?.record;
  const variantsQuery = useGetDatabaseRecordVariants(table.name, recordId, {
    enabled: !isNew && table.options.variants.enabled,
  });
  const insertRecords = useInsertDatabaseRecords();
  const updateRecord = useUpdateDatabaseRecord();
  const translateRecords = useTranslateDatabaseRecords();
  const { track } = useTracker();

  const savedData = useMemo<PlainObject>(
    () => (isNew ? getNewRecordData(formFields) : (savedRecord?.data ?? {})),
    [isNew, formFields, savedRecord]
  );
  const sourceLocale = (savedRecord?.sourceLocale ?? defaultLocale) as Locale;
  const mergedData = mergeRecordEdits(savedData, edits, formFields);
  const isDirty = Object.keys(edits).length > 0;
  const isMigrating = table.status === 'migrating';
  const isReadOnly = isMigrating || !can('databaseRecord:write');

  // Statuses after the save, shown while editing (UI-33, UI-34)
  const previews = useMemo(() => {
    const entries = formFields.flatMap(
      (field): [string, TranslatableEditPreview][] =>
        field.translatable
          ? [
              [
                field.path,
                previewTranslatableEdit({
                  savedValue: savedData[field.name] as Record<string, string>,
                  savedTranslations: savedRecord?.translations?.[field.name],
                  draftValue: mergedData[field.name] as Record<string, string>,
                  sourceLocale,
                  autoFill: getAutoFillTarget(
                    table.options,
                    field.translatable.autoFill,
                    locales
                  ),
                }),
              ],
            ]
          : []
    );

    return Object.fromEntries(entries);
  }, [
    formFields,
    savedData,
    savedRecord,
    mergedData,
    sourceLocale,
    table.options,
    locales,
  ]);
  const invalidatedCount = Object.values(previews).reduce(
    (total, preview) => total + preview.invalidatedCount,
    0
  );

  /** Fills with AI the missing values, never those written by hand. */
  const fillWithAI = async (input: { path?: string; locales?: Locale[] }) => {
    const result = await translateRecords.mutateAsync({
      table: table.name,
      recordIds: [recordId],
      ...(input.path ? { fields: [input.path] } : {}),
      ...(input.locales?.length ? { locales: input.locales } : {}),
    });
    const job = result.data?.job;

    track('database_records_translated');
    if (job) setJobs((previousJobs) => [job, ...previousJobs]);
  };

  const preferredLocale = locales.find(
    (locale) =>
      locale === (params.fieldLocale || params.locale[0] || defaultLocale)
  );
  const focusedField = formFields.find((field) => field.path === params.field);
  const displayField = definition.analysis.fieldsByPath.get(
    getDisplayFieldPath(definition.analysis)
  );
  const recordTitle =
    savedRecord && displayField
      ? formatRecordTitle(
          resolveCellValue({
            record: savedRecord,
            field: displayField,
            locale: preferredLocale ?? sourceLocale,
            defaultLocale,
          }).value
        )
      : '';

  const recordSidebar = useDatabaseRecordSidebar();
  const sidebarEntry = getRecordSidebarEntry(table.name, recordId);
  const isRecordPinned = recordSidebar.isPinned(sidebarEntry);
  const { setTitle: setSidebarTitle } = recordSidebar;

  // The sidebar follows the title of a pinned record
  useEffect(() => {
    if (isRecordPinned && recordTitle)
      setSidebarTitle(sidebarEntry, recordTitle);
  }, [isRecordPinned, recordTitle, setSidebarTitle, sidebarEntry]);

  const contextValue: RecordFormContextValue = {
    table: table.name,
    issues,
    locales,
    sourceLocale,
    preferredLocale,
    displayLocale: displayLocale as Locale,
    translations: savedRecord?.translations,
    previews,
    getLockReason: (input) =>
      getFieldLockReason(session, { ...input, sourceLocale }),
    ...(isNew ? {} : { onFillWithAI: fillWithAI }),
    isFillingWithAI: translateRecords.isPending,
    isReadOnly,
  };

  // Leaving with unsaved changes asks first (UI-38). A ref, so that a
  // navigation right after a save or a deletion is not blocked.
  const isDirtyRef = useRef(isDirty);

  useEffect(() => {
    isDirtyRef.current = isDirty;
  }, [isDirty]);

  const blocker = useBlocker({
    // Expanding a field keeps the other draft values in this form.
    shouldBlockFn: ({ current, next }) =>
      isDirtyRef.current && current.pathname !== next.pathname,
    enableBeforeUnload: () => isDirtyRef.current,
    withResolver: true,
  });

  const save = async () => {
    try {
      if (isNew) {
        const result = await insertRecords.mutateAsync({
          table: table.name,
          records: [mergedData],
          options: { locale: sourceLocale },
        });
        const [insertedId] = result.data?.ids ?? [];

        isDirtyRef.current = false;
        setEdits({});
        if (insertedId) {
          await navigate({
            to: '/database/$table/$recordId',
            params: { table: table.name, recordId: insertedId },
            search: true,
          });
        }
        return;
      }

      await updateRecord.mutateAsync({
        table: table.name,
        recordId,
        patch: edits,
        options: {
          locale: sourceLocale,
          ...(savedRecord ? { expectedUpdatedAt: savedRecord.updatedAt } : {}),
        },
      });
      setEdits((currentEdits) => removeSavedEdits(currentEdits, edits));
      setIsConflict(false);
    } catch (error) {
      const payload = getRequestErrorPayload(error);

      // Modified by someone else since it was opened (UI-39)
      if (payload.status === 412 || payload.code === 'RECORD_MODIFIED') {
        setIsConflict(true);
        await recordQuery.refetch();
        return;
      }
      // Error of one field, shown under it (UI-31)
      if (payload.field) {
        if (focusedField && payload.field !== focusedField.path)
          setParam('field', null);
        setIssues({
          [payload.field]: { code: 'server', serverCode: payload.code },
        });
      }
    }
  };

  const requestSave = () => {
    const nextIssues = validateRecordData(formFields, mergedData, sourceLocale);

    setIssues(nextIssues);
    if (Object.keys(nextIssues).length > 0) {
      if (focusedField) setParam('field', null);
      return;
    }
    if (invalidatedCount > 0) {
      setIsStaleConfirmOpen(true);
      return;
    }
    void save();
  };

  if (!isNew && recordQuery.isPending) return <RecordFormSkeleton />;
  if (!isNew && !savedRecord) {
    return <PageError onRetry={() => recordQuery.refetch()} />;
  }

  const savedVariants: DatabaseVariantAPI[] =
    variantsQuery.data?.data?.variants ?? [];
  const unsavedVariants = draftVariants.filter(
    (draft) =>
      !savedVariants.some((variant) => variant.variantKey === draft.variantKey)
  );
  const variants: (DatabaseVariantAPI | DraftVariant)[] = [
    ...savedVariants,
    ...unsavedVariants,
  ];
  const variantKeys = variants.map((variant) => variant.variantKey);
  const requestedTab = params.tab || params.variant;
  const activeTab = variantKeys.includes(requestedTab)
    ? requestedTab
    : BASE_TAB;
  const activeVariant = variants.find(
    (variant) => variant.variantKey === activeTab
  );
  const canAddVariant =
    !isReadOnly &&
    // Creating a variant is not a translation (UI-82)
    getActionLock('databaseRecord:write') === null &&
    table.options.variants.enabled &&
    (!table.options.variants.names ||
      table.options.variants.objects ||
      table.options.variants.names.some((name) => !variantKeys.includes(name)));

  const hasTranslations = formFields.some((field) => field.translatable);
  const visibleFields = focusedField ? [focusedField] : formFields;

  return (
    <RecordFormContext.Provider value={contextValue}>
      {/* Same locale picker as the dictionary editor; the choice stays in the URL */}
      <LocaleSwitcherContentProvider
        availableLocales={locales}
        defaultSelectedLocales={[sourceLocale]}
        selectedLocales={params.locale.length ? params.locale : undefined}
        onSelectedLocalesChange={(selected) =>
          setParams({ locale: selected.map(String) })
        }
      >
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-xl font-medium" dir="auto">
                {isNew ? (
                  <>
                    {content.newTitle}{' '}
                    <bdi dir="ltr">{formatFieldLabel(table.name)}</bdi>
                  </>
                ) : (
                  recordTitle || content.title
                )}
              </h2>
              {!isNew && (
                <div className="flex items-center gap-2 text-sm text-text/65">
                  <CopyableId id={recordId} className="text-text/65" />
                  <span className="whitespace-nowrap">
                    · {navigation.schema} v{table.version}
                  </span>
                </div>
              )}
            </div>
            <div className="ms-auto flex flex-wrap items-center gap-3">
              {hasTranslations && <TranslationStatusLegend />}
              {hasTranslations && locales.length > 1 && (
                <LocaleSwitcherContent
                  size="sm"
                  variant="outline"
                  color="neutral"
                  roundedSize="2xl"
                />
              )}
              {!isNew && (
                <SidebarPinButton
                  identifier={recordId}
                  isPinned={isRecordPinned}
                  onPin={() => recordSidebar.pin(sidebarEntry)}
                  onUnpin={() => recordSidebar.unpin(sidebarEntry)}
                />
              )}
            </div>
          </header>
          {jobs.map((job) => (
            <JobProgress key={job.id} job={job} />
          ))}

          {isMigrating && (
            <output className="text-sm text-warning">
              {content.migratingReadOnly}
            </output>
          )}

          {isConflict && (
            <Container
              roundedSize="2xl"
              border
              borderColor="warning"
              padding="md"
              gap="md"
              role="alert"
            >
              <p className="text-sm font-medium">{content.conflict.title}</p>
              <p className="text-sm text-neutral">
                {content.conflict.description}
              </p>
              <table className="text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="text-start">
                      {content.conflict.field}
                    </th>
                    <th scope="col" className="text-start">
                      {content.conflict.yours}
                    </th>
                    <th scope="col" className="text-start">
                      {content.conflict.server}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(edits).map((name) => (
                    <tr key={name}>
                      <td dir="ltr">{name}</td>
                      <td className="max-w-64 truncate">
                        {formatCellText(mergedData[name])}
                      </td>
                      <td className="max-w-64 truncate">
                        {formatCellText(savedData[name])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap gap-2">
                <Button
                  label={content.conflict.reload.value}
                  variant="outline"
                  color="text"
                  size="sm"
                  onClick={() => {
                    setEdits({});
                    setIsConflict(false);
                  }}
                >
                  {content.conflict.reload}
                </Button>
                <Button
                  label={content.conflict.keepMine.value}
                  color="text"
                  size="sm"
                  isLoading={updateRecord.isPending}
                  onClick={() => void save()}
                >
                  {content.conflict.keepMine}
                </Button>
              </div>
            </Container>
          )}

          {!isNew && (variants.length > 0 || canAddVariant) && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {variants.length > 0 && (
                  <DatabaseTabs
                    label={content.variants.label.value}
                    selected={activeTab}
                    tabs={[
                      <button
                        key={BASE_TAB}
                        type="button"
                        className={databaseTabClassName}
                        onClick={() => setParams({ tab: BASE_TAB, field: '' })}
                      >
                        {content.variants.base}
                      </button>,
                      ...variants.map((variant) => (
                        <button
                          key={variant.variantKey}
                          type="button"
                          className={databaseTabClassName}
                          onClick={() =>
                            setParams({ tab: variant.variantKey, field: '' })
                          }
                        >
                          <VariantLabel variant={variant.variant} />
                        </button>
                      )),
                    ]}
                  />
                )}
                {canAddVariant && (
                  <Button
                    color="text"
                    size={addingVariant ? 'icon-sm' : 'sm'}
                    variant="hoverable"
                    Icon={addingVariant ? X : Plus}
                    label={
                      addingVariant
                        ? actions.cancel.value
                        : content.variants.add.value
                    }
                    aria-expanded={addingVariant}
                    onClick={() => setAddingVariant((open) => !open)}
                  >
                    {!addingVariant && content.variants.add}
                  </Button>
                )}
              </div>
              {canAddVariant && addingVariant && (
                <NewVariantForm
                  options={table.options}
                  existingKeys={variantKeys}
                  onAdd={(draft) => {
                    setDraftVariants((previous) => [...previous, draft]);
                    setAddingVariant(false);
                    setParams({ tab: draft.variantKey, field: '' });
                  }}
                />
              )}
            </div>
          )}

          {activeVariant && !isNew ? (
            <VariantEditor
              key={`${activeVariant.variantKey}-${'updatedAt' in activeVariant ? activeVariant.updatedAt : 'draft'}`}
              table={table.name}
              recordId={recordId}
              fields={formFields}
              focusedPath={focusedField?.path}
              onFocusChange={(path) => setParam('field', path)}
              baseData={savedData}
              variant={activeVariant}
              protectedFields={getProtectedVariantFields(fields, table.options)}
              onDeleted={() => {
                setDraftVariants((previous) =>
                  previous.filter(
                    (draft) => draft.variantKey !== activeVariant.variantKey
                  )
                );
                setParam('tab', BASE_TAB);
              }}
            />
          ) : (
            <form
              ref={formRef}
              className="flex min-w-0 flex-1 flex-col"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                requestSave();
              }}
            >
              <div className="divide-y divide-neutral/15 border-t border-neutral/20">
                {visibleFields.map((field) => (
                  <FieldControl
                    key={field.name}
                    field={field}
                    expanded={Boolean(focusedField)}
                    headerAction={
                      <FieldFocusButton
                        focused={Boolean(focusedField)}
                        onClick={() =>
                          setParam('field', focusedField ? null : field.path)
                        }
                      />
                    }
                    path={field.path}
                    value={mergedData[field.name]}
                    onChange={(value) =>
                      setEdits((previousEdits) =>
                        applyFieldEdit(
                          previousEdits,
                          field,
                          value,
                          savedData[field.name]
                        )
                      )
                    }
                  />
                ))}
              </div>
              <div className={RECORD_FOOTER_CLASS_NAME}>
                {!isNew && (
                  <PermissionButton
                    permission="databaseRecord:write"
                    label={actions.delete.value}
                    variant="hoverable"
                    color="error"
                    Icon={Trash2}
                    disabled={isMigrating}
                    onClick={() => setIsDeleteOpen(true)}
                  >
                    {actions.delete}
                  </PermissionButton>
                )}
                <div className="ms-auto flex flex-wrap items-center gap-2">
                  {isDirty && (
                    <Button
                      label={actions.discard.value}
                      variant="hoverable"
                      color="text"
                      onClick={() => {
                        setEdits({});
                        setIssues({});
                      }}
                    >
                      {actions.discard}
                    </Button>
                  )}
                  {!isNew && hasTranslations && (
                    <PermissionButton
                      permission="databaseRecord:write"
                      isTranslationAction
                      label={content.fillAllContent.value}
                      variant="outline"
                      color="neutral"
                      Icon={WandSparkles}
                      disabled={isReadOnly || isDirty}
                      isLoading={translateRecords.isPending}
                      onClick={() => void fillWithAI({})}
                    >
                      {content.fillAllContent}
                    </PermissionButton>
                  )}
                  <PermissionButton
                    permission="databaseRecord:write"
                    // A reviewer saves translations, never a new record
                    isTranslationAction={!isNew}
                    type="submit"
                    label={actions.save.value}
                    color="text"
                    Icon={Save}
                    disabled={(!isDirty && !isNew) || isReadOnly}
                    isLoading={
                      insertRecords.isPending || updateRecord.isPending
                    }
                  >
                    {actions.save}
                  </PermissionButton>
                </div>
              </div>
            </form>
          )}
        </div>

        <ConfirmModal
          isOpen={isStaleConfirmOpen}
          onClose={() => setIsStaleConfirmOpen(false)}
          onConfirm={() => {
            setIsStaleConfirmOpen(false);
            void save();
          }}
          title={content.staleWarning.title}
          confirmLabel={actions.save.value}
        >
          <p className="text-sm">
            {content.staleWarning.description({ count: invalidatedCount })}
          </p>
        </ConfirmModal>

        <ConfirmModal
          isOpen={blocker.status === 'blocked'}
          onClose={() => blocker.reset?.()}
          onConfirm={() => blocker.proceed?.()}
          title={content.unsavedChanges.title}
          confirmLabel={content.unsavedChanges.leave.value}
          isDestructive
          isLongPress={false}
        >
          <p className="text-sm">{content.unsavedChanges.description}</p>
        </ConfirmModal>

        {!isNew && (
          <DeleteRecordModal
            table={table.name}
            recordId={recordId}
            isOpen={isDeleteOpen}
            onClose={() => setIsDeleteOpen(false)}
            onDeleted={() => {
              setIsDeleteOpen(false);
              recordSidebar.unpin(sidebarEntry);
              isDirtyRef.current = false;
              setEdits({});
              void navigate({
                to: '/database/$table',
                params: { table: table.name },
              });
            }}
          />
        )}
      </LocaleSwitcherContentProvider>
    </RecordFormContext.Provider>
  );
};
