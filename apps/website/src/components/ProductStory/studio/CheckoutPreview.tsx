import { Button } from '@intlayer/design-system/button';
import { Gift, RadioTower } from '@intlayer/design-system/icons';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren } from 'react';
import { useIntlayer } from 'react-intlayer';
import { BrowserFrame } from './BrowserFrame';
import { SHOP_FLAG_KEYS, type ShopFlagKey } from './flagSample';

type CheckoutVersionProps = PropsWithChildren<{ isVisible: boolean }>;

const CheckoutVersion: FC<CheckoutVersionProps> = ({ isVisible, children }) => (
  <div
    inert={!isVisible}
    className={cn(
      'absolute inset-0 mx-auto flex w-full max-w-md flex-col justify-center gap-3 px-5 transition-all duration-500 motion-reduce:transition-none md:gap-5',
      isVisible ? 'opacity-100' : 'translate-y-4 opacity-0'
    )}
  >
    {children}
  </div>
);

const FormField: FC<PropsWithChildren> = ({ children }) => (
  <span className="flex h-10 items-center rounded-xl border border-neutral/20 px-4 text-muted-foreground md:h-11">
    {children}
  </span>
);

type CheckoutPreviewProps = {
  /** Value of each flag the shop reads. */
  flags: Record<ShopFlagKey, boolean>;
  onChange: (flagKey: ShopFlagKey, value: boolean) => void;
};

/** Checkout of the sample shop, with a switch for each flag it reads. */
export const CheckoutPreview: FC<CheckoutPreviewProps> = ({
  flags,
  onChange,
}) => {
  const isNew = flags['new-checkout'];
  const {
    legacyStep,
    legacyTitle,
    emailField,
    addressField,
    nextLabel,
    newTitle,
    newSummary,
    expressSummary,
    giftCard,
    onLabel,
    offLabel,
    payLabel,
    otherPayment,
    liveLabel,
  } = useIntlayer('flags-studio');

  const summary = flags['express-delivery'] ? expressSummary : newSummary;
  const giftCardButton = flags['gift-cards'] && (
    <Button
      label={giftCard.value}
      Icon={Gift}
      variant="outline"
      color="text"
      size="lg"
      isFullWidth
      className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none"
    >
      {giftCard}
    </Button>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col p-2.5 md:p-4">
      <BrowserFrame url="storefront.example/checkout">
        <div className="relative flex-1">
          <CheckoutVersion isVisible={!isNew}>
            <span className="text-xs text-muted-foreground">{legacyStep}</span>
            <span className="flex flex-col gap-1">
              <span className="text-2xl font-medium">{legacyTitle}</span>
              <span className="text-muted-foreground">{summary}</span>
            </span>
            <FormField>{emailField}</FormField>
            <FormField>{addressField}</FormField>
            <Button
              label={nextLabel.value}
              variant="outline"
              color="text"
              size="lg"
              isFullWidth
            >
              {nextLabel}
            </Button>
            {giftCardButton}
          </CheckoutVersion>
          <CheckoutVersion isVisible={isNew}>
            <span className="text-2xl font-medium md:text-4xl">{newTitle}</span>
            <span className="text-base text-muted-foreground md:text-lg">
              {summary}
            </span>
            <Button label={payLabel.value} color="text" size="lg" isFullWidth>
              {payLabel}
            </Button>
            <Button
              label={otherPayment.value}
              variant="outline"
              color="text"
              size="lg"
              isFullWidth
            >
              {otherPayment}
            </Button>
            {giftCardButton}
          </CheckoutVersion>
        </div>
        <span
          className={cn(
            'absolute inset-e-3 top-12 flex items-center gap-1.5 rounded-lg border border-neutral/20 bg-card px-2.5 py-1 text-xs text-muted-foreground transition-opacity duration-300',
            isNew ? 'opacity-100' : 'opacity-0'
          )}
        >
          <RadioTower className="size-3.5" />
          {liveLabel}
        </span>
      </BrowserFrame>
      <div className="flex shrink-0 items-center justify-center gap-6 pt-2.5 md:pt-3.5">
        {SHOP_FLAG_KEYS.map((flagKey) => (
          <span
            key={flagKey}
            className={cn(
              'flex items-center gap-2 font-mono text-xs',
              flagKey !== 'new-checkout' && 'max-md:hidden'
            )}
          >
            {flagKey}
            <SwitchSelector
              size="xs"
              aria-label={flagKey}
              value={flags[flagKey]}
              choices={[
                { content: offLabel.value, value: false },
                { content: onLabel.value, value: true },
              ]}
              onChange={(value: boolean) => onChange(flagKey, value)}
            />
          </span>
        ))}
      </div>
    </div>
  );
};
