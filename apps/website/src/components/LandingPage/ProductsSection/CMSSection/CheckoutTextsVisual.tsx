import { Input } from '@intlayer/design-system/input';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { BrowserFrame } from '~/components/ProductStory/studio/BrowserFrame';
import {
  CHECKOUT_FIELDS,
  type FieldKey,
} from '~/components/ProductStory/studio/checkoutContent';

const EDITED_FIELD_KEYS = [
  'title',
  'delivery',
  'payment.submit',
] as const satisfies readonly FieldKey[];

type EditedFieldKey = (typeof EDITED_FIELD_KEYS)[number];

const getInitialText = (fieldKey: EditedFieldKey): string =>
  CHECKOUT_FIELDS.find(({ key }) => key === fieldKey)?.values.en ?? '';

/** Texts of the sample shop: the page follows what is typed below it. */
export const CheckoutTextsVisual: FC = () => {
  const [texts, setTexts] = useState<Record<EditedFieldKey, string>>(() => ({
    title: getInitialText('title'),
    delivery: getInitialText('delivery'),
    'payment.submit': getInitialText('payment.submit'),
  }));

  return (
    <div dir="ltr" lang="en" className="flex min-w-0 flex-col gap-4 text-left">
      <BrowserFrame url="storefront.example/checkout" className="flex-none">
        <div className="flex h-26 flex-col justify-center gap-1 px-5 md:h-32">
          <span className="truncate text-xl font-medium text-foreground">
            {texts.title}
          </span>
          <span className="truncate text-sm text-muted-foreground">
            {texts.delivery}
          </span>
          <span className="mt-2 w-fit max-w-full truncate rounded-lg bg-text px-3 py-1.5 text-xs font-medium text-text-opposite">
            {texts['payment.submit']}
          </span>
        </div>
      </BrowserFrame>
      <div className="flex flex-col gap-2">
        {EDITED_FIELD_KEYS.map((fieldKey) => (
          <label
            key={fieldKey}
            className={cn(
              'flex items-center gap-3',
              // No room for a third field on phones
              fieldKey === 'payment.submit' && 'max-md:hidden'
            )}
          >
            <span className="w-28 shrink-0 truncate font-mono text-xs text-muted-foreground">
              {fieldKey}
            </span>
            <Input
              size="sm"
              value={texts[fieldKey]}
              onChange={({ target }) =>
                setTexts((current) => ({
                  ...current,
                  [fieldKey]: target.value,
                }))
              }
              // The carousel moves its slides on a drag
              onMouseDown={(event) => event.stopPropagation()}
              className="min-w-0 flex-1 select-text"
            />
          </label>
        ))}
      </div>
    </div>
  );
};
