import type { DatabaseVariantAPI } from '@intlayer/backend-contract/database';
import {
  isPlainObject,
  type PlainObject,
  toCanonicalJson,
} from '@intlayer/db/core';
import {
  useDeleteDatabaseRecordVariant,
  usePromoteDatabaseRecordVariant,
  useUpsertDatabaseRecordVariant,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { ArrowUpToLine, Save, Trash2 } from '@intlayer/design-system/icons';
import { Checkbox } from '@intlayer/design-system/input';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PermissionButton } from '../PermissionButton';
import type { FormFieldDescriptor } from '../utils/formFields';
import { formatCellText } from '../utils/tableFields';
import {
  type RecordIssues,
  validateRecordData,
} from '../utils/validateRecordData';
import { getOverriddenFields } from '../utils/variantFields';
import { FieldControl } from './FieldControl';
import { FieldFocusButton, FieldRow } from './FieldRow';
import type { DraftVariant } from './NewVariantForm';
import { RECORD_FOOTER_CLASS_NAME } from './recordFooterClassName';
import { RecordFormContext, useRecordFormContext } from './RecordFormContext';

type VariantEditorProps = {
  table: string;
  recordId: string;
  fields: FormFieldDescriptor[];
  focusedPath?: string;
  onFocusChange: (path: string | null) => void;
  /** Saved content of the base record. */
  baseData: PlainObject;
  /** Saved variant, or one added in the form and not saved yet. */
  variant: DatabaseVariantAPI | DraftVariant;
  /** `unique` and reference fields (UI-42). */
  protectedFields: Set<string>;
  onDeleted: () => void;
};

/** Whether the variant was saved already. */
const isSavedVariant = (
  variant: VariantEditorProps['variant']
): variant is DatabaseVariantAPI => 'data' in variant;

/** Preview of an inherited value: the source locale for a translatable one. */
const getInheritedText = (
  value: unknown,
  field: FormFieldDescriptor,
  sourceLocale: string
): string =>
  formatCellText(
    field.translatable && isPlainObject(value) ? value[sourceLocale] : value
  );

/**
 * One variant of a record (UI-41 to UI-43): a field it does not override
 * shows the base value dimmed, marked "inherited"; the "Override" switch makes
 * it editable, and turning it off removes the override. `unique` fields and
 * references cannot be overridden. Translatable fields keep their own locale
 * tabs and statuses.
 */
export const VariantEditor: FC<VariantEditorProps> = ({
  table,
  recordId,
  fields,
  focusedPath,
  onFocusChange,
  baseData,
  variant,
  protectedFields,
  onDeleted,
}) => {
  const parentContext = useRecordFormContext();
  const { variants } = useIntlayer('database-record-form');
  const { actions } = useIntlayer('database-common');
  const savedData = isSavedVariant(variant) ? variant.data : {};
  const [overrides, setOverrides] = useState<PlainObject>(savedData);
  const [issues, setIssues] = useState<RecordIssues>({});
  const [isPromoteOpen, setIsPromoteOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const upsertVariant = useUpsertDatabaseRecordVariant();
  const promoteVariant = usePromoteDatabaseRecordVariant();
  const deleteVariant = useDeleteDatabaseRecordVariant();
  const isDirty = toCanonicalJson(overrides) !== toCanonicalJson(savedData);
  const overriddenNames = getOverriddenFields(overrides);

  const contextValue = useMemo(
    () => ({
      ...parentContext,
      issues,
      translations: isSavedVariant(variant) ? variant.translations : undefined,
      previews: {},
    }),
    [parentContext, issues, variant]
  );

  const toggleOverride = (field: FormFieldDescriptor, isOverridden: boolean) =>
    setOverrides((previousOverrides) => {
      const { [field.name]: _removed, ...otherOverrides } = previousOverrides;

      return isOverridden
        ? { ...otherOverrides, [field.name]: baseData[field.name] }
        : otherOverrides;
    });

  const save = async () => {
    const nextIssues = validateRecordData(
      fields.filter((field) => field.name in overrides),
      overrides,
      parentContext.sourceLocale
    );

    setIssues(nextIssues);
    if (Object.keys(nextIssues).length > 0) {
      if (focusedPath) onFocusChange(null);
      return;
    }

    await upsertVariant.mutateAsync({
      table,
      recordId,
      variantKey: variant.variantKey,
      variant: variant.variant,
      data: overrides,
    });
  };

  return (
    <RecordFormContext.Provider value={contextValue}>
      <div className="flex min-w-0 flex-col divide-y divide-neutral/15 border-t border-neutral/20">
        {fields.map((field) => {
          if (focusedPath && field.path !== focusedPath) return null;
          const expand = (
            <FieldFocusButton
              focused={Boolean(focusedPath)}
              onClick={() => onFocusChange(focusedPath ? null : field.path)}
            />
          );
          const isProtected = protectedFields.has(field.name);
          const isOverridden = field.name in overrides;
          const overrideSwitch = !isProtected && (
            <Checkbox
              name={`override-${field.name}`}
              role="switch"
              aria-checked={isOverridden}
              label={variants.override}
              checked={isOverridden}
              disabled={parentContext.isReadOnly}
              onChange={(event) => toggleOverride(field, event.target.checked)}
            />
          );

          if (isOverridden) {
            return (
              <FieldControl
                key={field.name}
                field={field}
                path={field.name}
                value={overrides[field.name]}
                onChange={(value) =>
                  setOverrides((previousOverrides) => ({
                    ...previousOverrides,
                    [field.name]: value,
                  }))
                }
                expanded={Boolean(focusedPath)}
                headerAction={
                  <>
                    {expand}
                    {overrideSwitch}
                  </>
                }
              />
            );
          }

          return (
            <FieldRow
              key={field.name}
              field={field}
              expanded={Boolean(focusedPath)}
              headerAction={
                <>
                  {expand}
                  {overrideSwitch}
                </>
              }
            >
              <span className="text-xs text-neutral">
                {isProtected ? variants.notOverridable : variants.inherited}
              </span>
              <p
                className={
                  focusedPath
                    ? 'wrap-break-word whitespace-pre-wrap text-text/70 italic'
                    : 'truncate text-sm text-neutral italic'
                }
              >
                {getInheritedText(
                  baseData[field.name],
                  field,
                  parentContext.preferredLocale ?? parentContext.sourceLocale
                ) || '-'}
              </p>
            </FieldRow>
          );
        })}
      </div>
      <div className={RECORD_FOOTER_CLASS_NAME}>
        {isSavedVariant(variant) && (
          <PermissionButton
            permission="databaseRecord:write"
            label={variants.delete.value}
            variant="hoverable"
            color="error"
            Icon={Trash2}
            disabled={parentContext.isReadOnly}
            onClick={() => setIsDeleteOpen(true)}
          >
            {variants.delete}
          </PermissionButton>
        )}
        <div className="ms-auto flex flex-wrap items-center gap-2">
          {isDirty && (
            <Button
              label={actions.discard.value}
              variant="hoverable"
              color="text"
              onClick={() => {
                setOverrides(savedData);
                setIssues({});
              }}
            >
              {actions.discard}
            </Button>
          )}
          {isSavedVariant(variant) && (
            <PermissionButton
              permission="databaseRecord:write"
              label={variants.applyToBase.value}
              variant="outline"
              color="text"
              Icon={ArrowUpToLine}
              disabled={isDirty || parentContext.isReadOnly}
              onClick={() => setIsPromoteOpen(true)}
            >
              {variants.applyToBase}
            </PermissionButton>
          )}
          <PermissionButton
            permission="databaseRecord:write"
            // A reviewer translates a saved variant, never creates one
            isTranslationAction={isSavedVariant(variant)}
            label={variants.save.value}
            color="text"
            Icon={Save}
            disabled={!isDirty || parentContext.isReadOnly}
            isLoading={upsertVariant.isPending}
            onClick={save}
          >
            {variants.save}
          </PermissionButton>
        </div>
      </div>

      <ConfirmModal
        isOpen={isPromoteOpen}
        onClose={() => setIsPromoteOpen(false)}
        onConfirm={async () => {
          await promoteVariant.mutateAsync({
            table,
            recordId,
            variantKey: variant.variantKey,
          });
          setIsPromoteOpen(false);
        }}
        title={variants.applyToBaseTitle}
        confirmLabel={variants.applyToBase.value}
        isLoading={promoteVariant.isPending}
      >
        <p className="text-sm">{variants.applyToBaseDescription}</p>
        <ul className="list-disc ps-5 text-sm">
          {overriddenNames.map((name) => (
            <li key={name} dir="ltr">
              {name}
            </li>
          ))}
        </ul>
      </ConfirmModal>

      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={async () => {
          await deleteVariant.mutateAsync({
            table,
            recordId,
            variantKey: variant.variantKey,
          });
          setIsDeleteOpen(false);
          onDeleted();
        }}
        title={variants.deleteTitle}
        confirmLabel={variants.delete.value}
        isDestructive
        isLoading={deleteVariant.isPending}
      />
    </RecordFormContext.Provider>
  );
};
