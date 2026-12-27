import { Button } from '@intlayer/design-system/button';
import { Check, MousePointer2 } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import { number } from 'intlayer/format';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { BrowserFrame } from './BrowserFrame';
import {
  type CheckoutProgress,
  type FieldKey,
  getCell,
} from './checkoutContent';

const PRODUCTS = [
  { key: 'lamp', price: 48 },
  { key: 'chair', price: 129 },
] as const;

type PagePreviewProps = {
  progress: CheckoutProgress;
  /** Text selected on the page. */
  selectedField?: FieldKey;
  onSelectField: (fieldKey: FieldKey) => void;
  /** Whether the pointer of the story is on the delivery line. */
  isPointing: boolean;
  /** Whether the page shows content that has just been published. */
  isPublished?: boolean;
};

/** The sample shop, open in the visual editor of Studio. */
export const PagePreview: FC<PagePreviewProps> = ({
  progress,
  selectedField,
  onSelectField,
  isPointing,
  isPublished = false,
}) => {
  const { lamp, chair, totalLabel, selectHint, publishedLabel } =
    useIntlayer('studio-story-ui');
  const { previewLocale } = progress;
  const productNames = { lamp, chair };
  const formatPrice = (price: number) =>
    number(price, {
      locale: previewLocale,
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    });
  const getText = (fieldKey: FieldKey) =>
    getCell(fieldKey, previewLocale, progress).text;
  const getFieldProps = (fieldKey: FieldKey) =>
    ({
      onClick: () => onSelectField(fieldKey),
      className: cn(
        // Phones: taller to reach a 24px target once the window is scaled
        'cursor-pointer rounded-md text-start outline-2 outline-offset-4 outline-transparent transition-[outline-color] duration-200 hover:outline-text/25 max-md:-mx-1.5 max-md:-my-2.5 max-md:px-1.5 max-md:py-2.5 max-md:-outline-offset-2',
        selectedField === fieldKey && 'outline-text/60 hover:outline-text/60'
      ),
    }) as const;

  return (
    <div className="flex min-h-0 flex-1 flex-col p-2.5 md:p-4">
      <BrowserFrame url="storefront.example/checkout">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-2 px-5 md:gap-6">
          <div className="flex flex-col gap-4 md:gap-1.5">
            <button
              type="button"
              {...getFieldProps('title')}
              className={cn(
                getFieldProps('title').className,
                'w-fit text-2xl font-medium md:text-4xl'
              )}
            >
              {getText('title')}
            </button>
            <span className="relative w-fit text-base text-muted-foreground md:text-lg">
              <button type="button" {...getFieldProps('delivery')}>
                {getText('delivery')}
              </button>
              <MousePointer2
                className={cn(
                  'absolute -inset-e-4 -bottom-4 size-5 fill-foreground text-background transition-all duration-500 motion-reduce:transition-none',
                  isPointing
                    ? 'opacity-100'
                    : 'translate-x-24 translate-y-20 opacity-0'
                )}
              />
            </span>
          </div>

          <div className="flex flex-col">
            {PRODUCTS.map(({ key, price }) => (
              <span
                key={key}
                className="flex items-center gap-4 border-t border-text/10 py-1.5 md:py-3.5"
              >
                <span className="flex-1">{productNames[key]}</span>
                <span className="tabular-nums">{formatPrice(price)}</span>
              </span>
            ))}
            <span className="flex border-t border-text/10 py-1.5 font-medium md:py-3.5">
              <span className="flex-1">{totalLabel}</span>
              <span className="tabular-nums">
                {formatPrice(
                  PRODUCTS.reduce((total, { price }) => total + price, 0)
                )}
              </span>
            </span>
          </div>

          <Button
            label={getText('payment.submit')}
            color="text"
            size="lg"
            isFullWidth
            onClick={() => onSelectField('payment.submit')}
            className={cn(
              'outline-2 outline-offset-4 outline-transparent',
              selectedField === 'payment.submit' && 'outline-text/60'
            )}
          >
            {getText('payment.submit')}
          </Button>
        </div>

        <span
          className={cn(
            'absolute inset-e-3 items-center gap-1.5 rounded-lg border border-neutral/20 bg-card px-2.5 py-1 text-xs text-muted-foreground transition-opacity duration-300 max-md:top-12 md:bottom-3',
            isPublished ? 'flex' : 'hidden md:flex',
            selectedField || isPublished ? 'opacity-100' : 'opacity-0'
          )}
        >
          {isPublished && <Check className="size-3.5" />}
          {isPublished ? publishedLabel : selectHint}
        </span>
      </BrowserFrame>
    </div>
  );
};
