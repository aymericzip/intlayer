import { Button } from '@intlayer/design-system/button';
import { ChevronDown, ChevronUp, Upload } from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  CHECKOUT_FIELDS,
  type CheckoutProgress,
  type FieldKey,
  getCell,
} from './checkoutContent';
import { EditableValue } from './EditableValue';
import { PanelHeader } from './PanelHeader';

type ContentPanelProps = {
  progress: CheckoutProgress;
  selectedField?: FieldKey;
  onSelectField: (fieldKey: FieldKey) => void;
  onChangeField: (fieldKey: FieldKey, text: string) => void;
  onPublish: () => void;
  onClose: () => void;
};

/** Content of the selected element, beside the page. */
export const ContentPanel: FC<ContentPanelProps> = ({
  progress,
  selectedField,
  onSelectField,
  onChangeField,
  onPublish,
  onClose,
}) => {
  const { panelTitle, publishLabel } = useIntlayer('studio-story-ui');

  return (
    <>
      <PanelHeader onClose={onClose}>{panelTitle}</PanelHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden p-3">
        <div className="mb-2 flex flex-col items-center gap-1 max-md:hidden">
          <span className="text-base font-medium">Checkout</span>
          <span
            dir="ltr"
            className="rounded-md bg-text/5 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
          >
            checkout.content.ts
          </span>
        </div>
        {CHECKOUT_FIELDS.map(({ key, ...field }) => {
          const isSelected = key === selectedField;
          const Icon = isSelected ? ChevronDown : ChevronUp;
          const label =
            'group' in field ? `${field.group} / ${field.label}` : field.label;

          return (
            <div
              key={key}
              className={
                isSelected
                  ? 'rounded-xl bg-text/5 px-3 py-2.5'
                  : 'rounded-xl px-3 py-2.5 transition-colors hover:bg-text/5'
              }
            >
              <button
                type="button"
                onClick={() => onSelectField(key)}
                className="-my-3 flex w-full cursor-pointer items-center justify-between py-3 font-medium"
              >
                {label}
                <Icon className="size-3.5" />
              </button>
              {isSelected && (
                <span className="mt-3 flex rounded-lg bg-background px-3 py-2.5 ring-2 ring-text/40 max-md:text-base [&_input]:-my-2 [&_input]:py-2">
                  <EditableValue
                    label={label}
                    value={getCell(key, progress.previewLocale, progress).text}
                    onChange={(text) => onChangeField(key, text)}
                    isTyping
                  />
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="shrink-0 border-t border-neutral/20 bg-background p-3">
        <Button
          label={publishLabel.value}
          Icon={Upload}
          color="text"
          size="md"
          isFullWidth
          className="max-md:min-h-11"
          onClick={onPublish}
        >
          {publishLabel}
        </Button>
      </div>
    </>
  );
};
