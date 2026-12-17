import {
  App_Dashboard_Analytics,
  Website_Doc_Analytics_Path,
} from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import { CookieIcon, RepeatIcon, SigmaIcon } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { LocaleKey, WindowFrame } from '~/components/ProductLanding/layout';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductHero } from '~/components/ProductLanding/ProductHero';
import {
  RESULT_SCOPES,
  type ResultScope,
  SAMPLE_EXPERIMENT_KEY,
  SAMPLE_RESULTS,
  SAMPLE_WINNER_VARIANT,
} from './sampleResults';

/** Results of a sample experiment, filterable by locale. */
const ExperimentPreview: FC = () => {
  const { preview } = useIntlayer('ab-testing-landing');
  const { locale } = useLocale();
  const [selectedScope, setSelectedScope] = useState<ResultScope>('all');

  const numberFormat = new Intl.NumberFormat(locale);
  const percentFormat = new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const results = SAMPLE_RESULTS[selectedScope];
  const highestRate = Math.max(
    ...results.map(({ conversions, visitors }) => conversions / visitors)
  );

  return (
    <WindowFrame
      title={SAMPLE_EXPERIMENT_KEY}
      aside={
        <fieldset
          aria-label={preview.localeFilter.value}
          className="m-0 flex min-w-0 items-center gap-1 border-0 p-0"
        >
          {RESULT_SCOPES.map((scope) => (
            <button
              key={scope}
              type="button"
              aria-pressed={scope === selectedScope}
              onClick={() => setSelectedScope(scope)}
              className="cursor-pointer rounded outline-none focus-visible:ring-2 focus-visible:ring-text/40"
            >
              <LocaleKey
                locale={scope === 'all' ? preview.allLocales.value : scope}
                isActive={scope === selectedScope}
              />
            </button>
          ))}
        </fieldset>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th scope="col" className="px-4 py-3 text-start font-normal">
                {preview.variant}
              </th>
              <th scope="col" className="px-4 py-3 text-end font-normal">
                {preview.visitors}
              </th>
              <th
                scope="col"
                className="hidden px-4 py-3 text-end font-normal sm:table-cell"
              >
                {preview.conversions}
              </th>
              <th
                scope="col"
                colSpan={2}
                className="px-4 py-3 text-start font-normal"
              >
                {preview.rate}
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map(({ variant, visitors, conversions }) => {
              const conversionRate = conversions / visitors;
              const isWinner = variant === SAMPLE_WINNER_VARIANT;

              return (
                <tr key={variant} className="border-t border-text/10">
                  <th
                    scope="row"
                    className="px-4 py-4 text-start font-mono text-xs font-normal text-foreground"
                  >
                    {variant}
                  </th>
                  <td className="px-4 py-4 text-end text-muted-foreground tabular-nums">
                    {numberFormat.format(visitors)}
                  </td>
                  <td className="hidden px-4 py-4 text-end text-muted-foreground tabular-nums sm:table-cell">
                    {numberFormat.format(conversions)}
                  </td>
                  <td aria-hidden="true" className="w-2/5 py-4 ps-4">
                    <span className="block h-1.5 rounded-full bg-text/5">
                      <span
                        className={cn(
                          'block h-full rounded-full transition-[width] duration-500',
                          isWinner ? 'bg-text' : 'bg-text/25'
                        )}
                        style={{
                          width: `${(conversionRate / highestRate) * 100}%`,
                        }}
                      />
                    </span>
                  </td>
                  <td
                    className={cn(
                      'w-16 py-4 ps-3 pe-4 text-end tabular-nums',
                      isWinner
                        ? 'font-medium text-foreground'
                        : 'text-muted-foreground'
                    )}
                  >
                    {percentFormat.format(conversionRate)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-text/10 px-4 py-3 text-xs text-muted-foreground">
        <span>
          {preview.winner}{' '}
          <span className="font-mono text-foreground">
            {SAMPLE_WINNER_VARIANT}
          </span>
        </span>
        <span className="font-mono tabular-nums">p &lt; 0.001</span>
      </div>
    </WindowFrame>
  );
};

export const HeroSection: FC = () => {
  const { hero } = useIntlayer('ab-testing-landing');

  return (
    <ProductHero
      eyebrow={hero.eyebrow}
      title={hero.title}
      description={hero.description}
      actions={
        <>
          <ProductAction
            isPrimary
            to={Website_Doc_Analytics_Path}
            label={hero.documentation.value}
          >
            {hero.documentation}
          </ProductAction>
          <ProductAction
            to={App_Dashboard_Analytics}
            label={hero.dashboard.value}
          >
            {hero.dashboard}
          </ProductAction>
        </>
      }
      meta={[
        { key: 'no-cookies', icon: <CookieIcon />, label: hero.meta.noCookies },
        {
          key: 'stable-assignment',
          icon: <RepeatIcon />,
          label: hero.meta.stableAssignment,
        },
        {
          key: 'significance',
          icon: <SigmaIcon />,
          label: hero.meta.significance,
        },
      ]}
      visual={<ExperimentPreview />}
    />
  );
};
