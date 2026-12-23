import { Button } from '@intlayer/design-system/button';
import { ChevronDown, ChevronUp, Upload } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CHECKOUT_FIELDS } from './checkoutContent';
import { TextCaret } from './TextCaret';

type ContentPanelProps = {
  /** Text of the selected field. */
  value: string;
};

/** Content of the selected element, beside the page. */
export const ContentPanel: FC<ContentPanelProps> = ({ value }) => {
  const { panelTitle, publishLabel } = useIntlayer('studio-story-ui');

  return (
    <>
      <div className="flex h-11 shrink-0 items-center border-b border-neutral/20 px-4 text-xs font-medium">
        {panelTitle}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden p-3">
        <div className="mb-2 flex flex-col items-center gap-1">
          <span className="text-base font-medium">Checkout</span>
          <span
            dir="ltr"
            className="rounded-md bg-text/5 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
          >
            checkout.content.ts
          </span>
        </div>
        {CHECKOUT_FIELDS.map(({ key, ...field }) => {
          const isSelected = key === 'delivery';
          const Icon = isSelected ? ChevronDown : ChevronUp;
          const label =
            'group' in field ? `${field.group} / ${field.label}` : field.label;

          return (
            <div
              key={key}
              className={
                isSelected ? 'rounded-xl bg-text/5 px-3 py-2.5' : 'px-3 py-2.5'
              }
            >
              <span className="flex items-center justify-between font-medium">
                {label}
                <Icon className="size-3.5" />
              </span>
              {isSelected && (
                <span className="mt-2 block rounded-lg bg-background px-3 py-2.5 ring-2 ring-text/40">
                  {value}
                  <TextCaret />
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
        >
          {publishLabel}
        </Button>
      </div>
    </>
  );
};
