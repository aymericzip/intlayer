import {
  App_Dashboard_Flags,
  Website_Doc_FeatureFlags_Path,
} from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import { FileJsonIcon, RefreshCwOffIcon, ShieldCheckIcon } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { WindowFrame } from '~/components/ProductLanding/layout';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductHero } from '~/components/ProductLanding/ProductHero';

const PRICING_LAYOUTS = ['grid', 'list'] as const;

type PricingLayout = (typeof PRICING_LAYOUTS)[number];

/** Placeholder pricing cards, laid out like the selected flag value. */
const PRICING_CARD_KEYS = ['starter', 'team', 'enterprise'] as const;

type FlagSwitchProps = {
  flagKey: string;
  isChecked: boolean;
  onCheckedChange: (isChecked: boolean) => void;
};

/** Switch of a boolean flag, as on the flags page of the CMS. */
const FlagSwitch: FC<FlagSwitchProps> = ({
  flagKey,
  isChecked,
  onCheckedChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={isChecked}
    aria-label={flagKey}
    onClick={() => onCheckedChange(!isChecked)}
    className={cn(
      'inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-text/40',
      isChecked ? 'bg-text' : 'bg-text/15'
    )}
  >
    <span
      className={cn(
        'size-4 rounded-full bg-background shadow-sm transition-transform',
        isChecked
          ? 'translate-x-4.5 rtl:-translate-x-4.5'
          : 'translate-x-0.5 rtl:-translate-x-0.5'
      )}
    />
  </button>
);

/**
 * Flags page of the CMS next to the app reading those flags: switching a value
 * updates the app preview, as Live Sync would.
 */
const FlagsPreview: FC = () => {
  const { preview } = useIntlayer('feature-flags-landing');
  const [isNewCheckout, setIsNewCheckout] = useState(true);
  const [pricingLayout, setPricingLayout] = useState<PricingLayout>('grid');

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <WindowFrame
        title={preview.flagsTitle}
        aside={
          <span className="font-mono text-xs text-muted-foreground">
            production
          </span>
        }
      >
        <ul className="divide-y divide-text/10">
          <li className="flex items-center justify-between gap-4 px-4 py-4">
            <span className="flex min-w-0 flex-col gap-1">
              <span className="truncate font-mono text-sm text-foreground">
                new-checkout
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                boolean
              </span>
            </span>
            <FlagSwitch
              flagKey="new-checkout"
              isChecked={isNewCheckout}
              onCheckedChange={setIsNewCheckout}
            />
          </li>
          <li className="flex flex-col gap-3 px-4 py-4">
            <span className="flex min-w-0 flex-col gap-1">
              <span className="truncate font-mono text-sm text-foreground">
                pricing-layout
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                string
              </span>
            </span>
            <fieldset
              aria-label="pricing-layout"
              className="m-0 flex w-fit min-w-0 rounded-lg border border-text/10 p-0.5"
            >
              {PRICING_LAYOUTS.map((layout) => (
                <button
                  key={layout}
                  type="button"
                  aria-pressed={layout === pricingLayout}
                  onClick={() => setPricingLayout(layout)}
                  className={cn(
                    'cursor-pointer rounded-md px-3 py-1 font-mono text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-text/40',
                    layout === pricingLayout
                      ? 'bg-text text-text-opposite'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {layout}
                </button>
              ))}
            </fieldset>
          </li>
        </ul>
      </WindowFrame>

      <WindowFrame title={preview.appTitle}>
        <div className="flex flex-col gap-4 p-4">
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-muted-foreground">
            {`useFlag('new-checkout')   // ${isNewCheckout}\nuseFlag('pricing-layout') // '${pricingLayout}'`}
          </pre>
          <div
            className={cn(
              'gap-2',
              pricingLayout === 'grid' ? 'grid grid-cols-3' : 'flex flex-col'
            )}
          >
            {PRICING_CARD_KEYS.map((cardKey) => (
              <span
                key={cardKey}
                className={cn(
                  'flex gap-2 rounded-lg border border-text/10 p-2',
                  pricingLayout === 'grid'
                    ? 'flex-col'
                    : 'flex-row items-center'
                )}
              >
                <span className="h-1.5 w-8 rounded-full bg-text/20" />
                <span className="h-1.5 w-12 rounded-full bg-text/10" />
              </span>
            ))}
          </div>
          <span
            className={cn(
              'self-start rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
              isNewCheckout
                ? 'bg-text text-text-opposite'
                : 'border border-text/20 text-muted-foreground'
            )}
          >
            {isNewCheckout ? preview.newCheckout : preview.legacyCheckout}
          </span>
        </div>
      </WindowFrame>
    </div>
  );
};

export const HeroSection: FC = () => {
  const { hero } = useIntlayer('feature-flags-landing');

  return (
    <ProductHero
      eyebrow={hero.eyebrow}
      title={hero.title}
      description={hero.description}
      actions={
        <>
          <ProductAction
            isPrimary
            to={Website_Doc_FeatureFlags_Path}
            label={hero.documentation.value}
          >
            {hero.documentation}
          </ProductAction>
          <ProductAction to={App_Dashboard_Flags} label={hero.dashboard.value}>
            {hero.dashboard}
          </ProductAction>
        </>
      }
      meta={[
        { key: 'typed', icon: <ShieldCheckIcon />, label: hero.meta.typed },
        { key: 'live', icon: <RefreshCwOffIcon />, label: hero.meta.live },
        { key: 'offline', icon: <FileJsonIcon />, label: hero.meta.offline },
      ]}
      visual={<FlagsPreview />}
    />
  );
};
