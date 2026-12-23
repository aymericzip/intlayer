import { Button } from '@intlayer/design-system/button';
import { cn } from '@intlayer/design-system/utils';
import { ArrowLeft, ArrowRight, MousePointer2, RotateCw } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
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
  /** Text shown in place of the delivery line while it is rewritten. */
  delivery: string;
  /** Whether the pointer is on the delivery line. */
  isSelecting: boolean;
};

/** The sample shop, open in the visual editor of Studio. */
export const PagePreview: FC<PagePreviewProps> = ({
  progress,
  delivery,
  isSelecting,
}) => {
  const { lamp, chair, totalLabel, selectHint } =
    useIntlayer('studio-story-ui');
  const { previewLocale } = progress;
  const productNames = { lamp, chair };
  const formatPrice = (price: number) =>
    new Intl.NumberFormat(previewLocale, {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(price);
  const getText = (fieldKey: FieldKey) =>
    getCell(fieldKey, previewLocale, progress).text;

  return (
    <div className="flex min-h-0 flex-1 flex-col p-2.5 md:p-4">
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-neutral/20">
        <div className="flex h-10 shrink-0 items-center gap-3 border-b border-neutral/20 bg-card px-3 text-muted-foreground">
          <ArrowLeft className="size-3.5 rtl:rotate-180" />
          <ArrowRight className="size-3.5 opacity-40 rtl:rotate-180" />
          <span
            dir="ltr"
            className="flex h-6 flex-1 items-center rounded-lg bg-neutral/10 px-3 text-xs"
          >
            storefront.example/checkout
          </span>
          <RotateCw className="size-3.5" />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-3 px-5 md:gap-6">
          <div className="flex flex-col gap-1.5">
            <span className="text-2xl font-medium md:text-4xl">
              {getText('title')}
            </span>
            <span className="relative w-fit text-base text-muted-foreground md:text-lg">
              <span
                className={cn(
                  'rounded-md outline-2 outline-offset-4 outline-transparent transition-[outline-color] duration-200',
                  isSelecting && 'outline-text/60'
                )}
              >
                {delivery}
              </span>
              <MousePointer2
                className={cn(
                  'absolute -inset-e-4 -bottom-4 size-5 fill-foreground text-background transition-all duration-500 motion-reduce:transition-none',
                  isSelecting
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
                className="flex items-center gap-4 border-t border-text/10 py-2.5 md:py-3.5"
              >
                <span className="flex-1">{productNames[key]}</span>
                <span className="tabular-nums">{formatPrice(price)}</span>
              </span>
            ))}
            <span className="flex border-t border-text/10 py-2.5 font-medium md:py-3.5">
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
          >
            {getText('payment.submit')}
          </Button>
        </div>

        <span
          className={cn(
            'absolute inset-e-3 bottom-3 hidden rounded-lg border border-neutral/20 bg-card px-2.5 py-1 text-xs text-muted-foreground transition-opacity duration-300 md:block',
            isSelecting ? 'opacity-100' : 'opacity-0'
          )}
        >
          {selectHint}
        </span>
      </div>
    </div>
  );
};
