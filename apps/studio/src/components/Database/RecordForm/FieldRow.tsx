import { Button } from '@intlayer/design-system/button';
import { Languages, Maximize2, Minimize2 } from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import { cn, formatFieldLabel } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { FormFieldDescriptor } from '../utils/formFields';

/** Shared label column for schema-generated inputs and translated values. */
export const FieldRow: FC<{
  field: FormFieldDescriptor;
  headerAction?: ReactNode;
  lock?: ReactNode;
  expanded?: boolean;
  children: ReactNode;
}> = ({ field, headerAction, lock, expanded, children }) => {
  const type = field.schema.enum
    ? 'enum'
    : (field.translatable?.format ?? field.schema.format ?? field.schema.type);
  return (
    <div
      className={cn(
        'grid min-w-0 items-start gap-3 py-4',
        !expanded && 'md:grid-cols-[minmax(10rem,24%)_minmax(0,1fr)] md:gap-6'
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          {field.translatable && (
            <Languages aria-hidden className="size-4 text-text/60" />
          )}
          <span
            dir="ltr"
            title={field.name}
            className={cn('font-medium wrap-break-word', expanded && 'text-xl')}
          >
            {formatFieldLabel(field.name)}
            {field.required && (
              <span aria-hidden="true" className="text-text/50">
                {' '}
                *
              </span>
            )}
          </span>
          {type && (
            <code
              dir="ltr"
              className="rounded-md bg-neutral/10 px-1.5 py-0.5 text-xs text-text/70"
            >
              {type}
            </code>
          )}
          {lock}
          {headerAction}
        </div>
        {field.description && (
          <p className="text-sm text-text/65">{field.description}</p>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-2">{children}</div>
    </div>
  );
};

/** Open or close the field comparison without discarding the current draft. */
export const FieldFocusButton: FC<{
  focused: boolean;
  onClick: () => void;
}> = ({ focused, onClick }) => {
  const { actions } = useIntlayer('database-common');
  const label = focused ? actions.collapse.value : actions.expand.value;
  return (
    <PopoverHint hint={label} className="ms-auto">
      <Button
        label={label}
        variant="hoverable"
        size="icon-md"
        color="text"
        Icon={focused ? Minimize2 : Maximize2}
        className="text-text/60 hover:text-text"
        onClick={onClick}
      />
    </PopoverHint>
  );
};
