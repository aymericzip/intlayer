import { isPlainObject } from '@intlayer/db/core';
import { Button } from '@intlayer/design-system/button';
import {
  ArrowDown,
  ArrowUp,
  Lock,
  Plus,
  Trash2,
} from '@intlayer/design-system/icons';
import { Checkbox, Input } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { Select } from '@intlayer/design-system/select';
import { TextArea } from '@intlayer/design-system/text-area';
import {
  type FC,
  type ReactNode,
  lazy,
  Suspense,
  useId,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { ReferencePicker } from '../ReferencePicker';
import type { FieldLockReason } from '../utils/databaseAccess';
import type { FormControl, FormFieldDescriptor } from '../utils/formFields';
import { FieldIssueMessage } from './FieldIssueMessage';
import { FieldRow } from './FieldRow';
import { useRecordFormContext } from './RecordFormContext';
import { TranslatableFieldControl } from './TranslatableFieldControl';

const MarkdownFieldEditor = lazy(() => import('./MarkdownFieldEditor'));

/** Value of the empty option of an optional list. */
const NONE_VALUE = '__none__';

/** Value written in a `datetime-local` input: `YYYY-MM-DDTHH:mm` in local time. */
const toLocalDateTimeInput = (isoValue: unknown): string => {
  if (typeof isoValue !== 'string' || !isoValue) return '';

  const date = new Date(isoValue);

  if (Number.isNaN(date.getTime())) return '';

  const offsetDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000
  );

  return offsetDate.toISOString().slice(0, 16);
};

type ValueControlProps = {
  control: FormControl;
  value: unknown;
  onChange: (value: unknown) => void;
  /** Actual path of the value, for its issues. */
  path: string;
  label: string;
  isLocked: boolean;
  required: boolean;
  describedBy?: string;
};

/** Raw JSON editor of a shape the form cannot edit field by field. */
const JsonControl: FC<ValueControlProps> = ({
  value,
  onChange,
  label,
  isLocked,
  describedBy,
}) => {
  const { fieldControl } = useIntlayer('database-record-form');
  const valueText = value === undefined ? '' : JSON.stringify(value, null, 2);
  const [text, setText] = useState(valueText);
  const [isInvalid, setIsInvalid] = useState(false);
  const [displayedValueText, setDisplayedValueText] = useState(valueText);

  // The value changed (discarded edits, reordered items): a stale text would
  // be written back on blur
  if (valueText !== displayedValueText) {
    setDisplayedValueText(valueText);
    setText(valueText);
    setIsInvalid(false);
  }

  return (
    <div className="flex flex-col gap-1">
      <TextArea
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={isInvalid}
        dir="ltr"
        className="font-mono text-xs"
        value={text}
        disabled={isLocked}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          try {
            onChange(text.trim() ? JSON.parse(text) : undefined);
            setIsInvalid(false);
          } catch {
            setIsInvalid(true);
          }
        }}
      />
      {isInvalid && (
        <p className="text-xs text-error">{fieldControl.invalidJson}</p>
      )}
    </div>
  );
};

/** Items of an array, added, removed and reordered (UI-30). */
const ArrayControl: FC<
  ValueControlProps & { control: Extract<FormControl, { control: 'array' }> }
> = ({ control, value, onChange, path, label, isLocked }) => {
  const { fieldControl } = useIntlayer('database-record-form');
  const items = Array.isArray(value) ? value : [];
  const canAdd =
    control.maxItems === undefined || items.length < control.maxItems;

  const updateItem = (index: number, itemValue: unknown) =>
    onChange(
      items.map((item, itemIndex) => (itemIndex === index ? itemValue : item))
    );
  const moveItem = (index: number, direction: -1 | 1) => {
    const nextItems = [...items];
    const [movedItem] = nextItems.splice(index, 1);

    nextItems.splice(index + direction, 0, movedItem);
    onChange(nextItems);
  };

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {items.map((item, index) => (
          // Items have no identity of their own: the position is their key
          // oxlint-disable-next-line react/no-array-index-key -- positional items
          <li key={index} className="flex items-start gap-2">
            <div className="flex-1">
              <ValueControl
                control={control.item}
                value={item}
                onChange={(itemValue) => updateItem(index, itemValue)}
                path={`${path}.${index}`}
                label={`${label} ${index + 1}`}
                isLocked={isLocked}
                required
              />
            </div>
            {!isLocked && (
              <div className="flex">
                <Button
                  label={fieldControl.moveUp.value}
                  variant="hoverable"
                  color="text"
                  size="icon-sm"
                  Icon={ArrowUp}
                  disabled={index === 0}
                  onClick={() => moveItem(index, -1)}
                />
                <Button
                  label={fieldControl.moveDown.value}
                  variant="hoverable"
                  color="text"
                  size="icon-sm"
                  Icon={ArrowDown}
                  disabled={index === items.length - 1}
                  onClick={() => moveItem(index, 1)}
                />
                <Button
                  label={fieldControl.removeItem.value}
                  variant="hoverable"
                  color="text"
                  className="hover:text-error"
                  size="icon-sm"
                  Icon={Trash2}
                  onClick={() =>
                    onChange(
                      items.filter((_item, itemIndex) => itemIndex !== index)
                    )
                  }
                />
              </div>
            )}
          </li>
        ))}
      </ol>
      {!isLocked && canAdd && (
        <Button
          label={fieldControl.addItem.value}
          variant="outline"
          color="text"
          size="sm"
          Icon={Plus}
          className="self-start"
          onClick={() =>
            onChange([
              ...items,
              control.item.control === 'object'
                ? {}
                : control.item.control === 'switch'
                  ? false
                  : undefined,
            ])
          }
        >
          {fieldControl.addItem}
        </Button>
      )}
    </div>
  );
};

/** References to several records, capped at `maxItems` (UI-30). */
const ReferenceListControl: FC<
  ValueControlProps & {
    control: Extract<FormControl, { control: 'referenceList' }>;
  }
> = ({ control, value, onChange, label, isLocked }) => {
  const { displayLocale } = useRecordFormContext();
  const ids = Array.isArray(value) ? value.map(String) : [];
  const canAdd =
    control.maxItems === undefined || ids.length < control.maxItems;

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1">
        {ids.map((recordId) => (
          <li key={recordId}>
            <ReferencePicker
              table={control.table}
              value={recordId}
              label={label}
              locale={displayLocale}
              disabled={isLocked}
              onChange={() => onChange(ids.filter((id) => id !== recordId))}
            />
          </li>
        ))}
      </ul>
      {!isLocked && canAdd && (
        <ReferencePicker
          table={control.table}
          value={undefined}
          label={label}
          locale={displayLocale}
          excludedIds={ids}
          onChange={(recordId) => recordId && onChange([...ids, recordId])}
        />
      )}
    </div>
  );
};

/** Control of one value, chosen from its generated control (UI-30). */
export const ValueControl: FC<ValueControlProps> = (props) => {
  const {
    control,
    value,
    onChange,
    path,
    label,
    isLocked,
    required,
    describedBy,
  } = props;
  const { issues, displayLocale } = useRecordFormContext();
  const { fieldControl } = useIntlayer('database-record-form');
  const isInvalid = Boolean(issues[path]);
  const commonProps = {
    'aria-label': label,
    'aria-describedby': describedBy,
    'aria-invalid': isInvalid,
    disabled: isLocked,
  };

  switch (control.control) {
    case 'input':
      return (
        <Input
          {...commonProps}
          type={
            control.format === 'email'
              ? 'email'
              : control.format === 'uri'
                ? 'url'
                : 'text'
          }
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case 'textarea':
      return (
        <TextArea
          {...commonProps}
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case 'markdown':
      return (
        <Suspense fallback={<TextArea {...commonProps} value="" readOnly />}>
          <MarkdownFieldEditor
            value={typeof value === 'string' ? value : ''}
            onChange={onChange}
            editable={!isLocked}
            label={label}
          />
        </Suspense>
      );
    case 'number':
      return (
        <Input
          {...commonProps}
          type="number"
          step={control.integer ? 1 : 'any'}
          value={typeof value === 'number' ? String(value) : ''}
          onChange={(event) =>
            onChange(
              event.target.value === '' ? undefined : Number(event.target.value)
            )
          }
        />
      );
    case 'switch':
      return (
        <Checkbox
          {...commonProps}
          role="switch"
          aria-checked={value === true}
          name={path}
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
        />
      );
    case 'select':
      return (
        <Select
          value={typeof value === 'string' ? value : NONE_VALUE}
          disabled={isLocked}
          onValueChange={(selected) =>
            onChange(selected === NONE_VALUE ? undefined : selected)
          }
        >
          <Select.Trigger aria-label={label} aria-invalid={isInvalid}>
            <Select.Value placeholder={fieldControl.selectPlaceholder.value} />
          </Select.Trigger>
          <Select.Content>
            {!required && (
              <Select.Item value={NONE_VALUE}>{fieldControl.none}</Select.Item>
            )}
            {control.options.map((option) => (
              <Select.Item key={option} value={option}>
                {option}
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      );
    case 'date':
      return (
        <Input
          {...commonProps}
          type={control.withTime ? 'datetime-local' : 'date'}
          value={
            control.withTime
              ? toLocalDateTimeInput(value)
              : typeof value === 'string'
                ? value.slice(0, 10)
                : ''
          }
          onChange={(event) =>
            onChange(
              event.target.value
                ? control.withTime
                  ? new Date(event.target.value).toISOString()
                  : event.target.value
                : undefined
            )
          }
        />
      );
    case 'object':
      return (
        <fieldset className="flex flex-col gap-3 rounded-lg border border-neutral/20 p-3">
          <legend className="px-1 text-xs text-neutral" dir="ltr">
            {label}
          </legend>
          {control.fields.map((nestedField) => (
            <FieldControl
              key={nestedField.name}
              field={nestedField}
              path={`${path}.${nestedField.name}`}
              value={isPlainObject(value) ? value[nestedField.name] : undefined}
              onChange={(nestedValue) =>
                onChange({
                  ...(isPlainObject(value) ? value : {}),
                  [nestedField.name]: nestedValue,
                })
              }
              parentLockReason={isLocked ? 'permission' : null}
            />
          ))}
        </fieldset>
      );
    case 'array':
      return <ArrayControl {...props} control={control} />;
    case 'reference':
      return (
        <ReferencePicker
          table={control.table}
          value={typeof value === 'string' && value ? value : undefined}
          label={label}
          locale={displayLocale}
          disabled={isLocked}
          onChange={onChange}
        />
      );
    case 'referenceList':
      return <ReferenceListControl {...props} control={control} />;
    case 'json':
      return <JsonControl {...props} />;
  }
};

type LockIndicatorProps = { reason: FieldLockReason };

/** Padlock of a read-only value, with the reason as tooltip (UI-37). */
export const LockIndicator: FC<LockIndicatorProps> = ({ reason }) => {
  const { lockReasons } = useIntlayer('database-common');
  const text = lockReasons[reason].value;

  return (
    <PopoverHint hint={text}>
      <button
        type="button"
        aria-label={text}
        className="inline-flex cursor-help text-neutral"
      >
        <Lock className="size-3.5" aria-hidden="true" />
      </button>
    </PopoverHint>
  );
};

type FieldControlProps = {
  field: FormFieldDescriptor;
  /** Actual path of the field (`links.0.label`). */
  path: string;
  value: unknown;
  onChange: (value: unknown) => void;
  /** Lock inherited from the enclosing field. */
  parentLockReason?: FieldLockReason | null;
  /** Shown next to the label (variant override switch…). */
  headerAction?: ReactNode;
  expanded?: boolean;
};

/**
 * One field of the generated form: label, control, issue under the field
 * (UI-31) and lock (UI-37). A translatable field gets one tab per locale
 * (UI-32).
 */
export const FieldControl: FC<FieldControlProps> = ({
  field,
  path,
  value,
  onChange,
  parentLockReason = null,
  headerAction,
  expanded,
}) => {
  const { issues, getLockReason, isReadOnly } = useRecordFormContext();
  const issueId = useId();

  if (field.translatable) {
    return (
      <TranslatableFieldControl
        field={field}
        path={path}
        value={value}
        onChange={onChange}
        headerAction={headerAction}
        expanded={expanded}
      />
    );
  }

  const lockReason = parentLockReason ?? getLockReason({ translatable: false });
  const isLocked = isReadOnly || lockReason !== null;

  return (
    <FieldRow
      field={field}
      expanded={expanded}
      headerAction={headerAction}
      lock={lockReason && <LockIndicator reason={lockReason} />}
    >
      <ValueControl
        control={field.control}
        value={value}
        onChange={onChange}
        path={path}
        label={field.name}
        isLocked={isLocked}
        required={field.required}
        describedBy={issues[path] ? issueId : undefined}
      />
      <FieldIssueMessage id={issueId} issue={issues[path]} />
    </FieldRow>
  );
};
