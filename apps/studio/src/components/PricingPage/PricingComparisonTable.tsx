import { Check, Minus } from '@intlayer/design-system/icons';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { cn } from '@intlayer/design-system/utils';
import { type FC, Fragment, type ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  formatPlanLimit,
  getPlanLimits,
  PLAN_LIMIT_KEYS,
  type PlanLimitKey,
} from './planPoints';

const PLAN_KEYS = ['free', 'premium', 'enterprise', 'lifetime'] as const;

type PlanKey = (typeof PLAN_KEYS)[number];

/** Plan whose column is raised as a panel. */
const HIGHLIGHTED_PLAN: PlanKey = 'premium';

type CellValue = boolean | ReactNode;

type Feature = {
  key: string;
  label: ReactNode;
} & Record<PlanKey, CellValue>;

type Category = {
  key: string;
  label: ReactNode;
  features: Feature[];
};

const Cell: FC<{ value: CellValue }> = ({ value }) => {
  const { included, notIncluded } = useIntlayer('pricing').comparisonTable;

  if (value === true) {
    return (
      <Check
        role="img"
        aria-label={included.value}
        className="mx-auto size-5"
      />
    );
  }

  if (value === false) {
    return (
      <Minus
        role="img"
        aria-label={notIncluded.value}
        className="mx-auto size-4 text-neutral/60"
      />
    );
  }

  return value;
};

export const PricingComparisonTable: FC = () => {
  const { locale } = useLocale();
  const { comparisonTable } = useIntlayer('pricing');
  const { title, categories, features, planNames } = comparisonTable;

  const getLimitFeature = (key: PlanLimitKey): Feature => {
    const getValue = (plan: PlanKey): ReactNode =>
      formatPlanLimit(plan, key, locale) ?? features.unlimited;

    return {
      key,
      label: features[key],
      free: getValue('free'),
      premium: getValue('premium'),
      enterprise: getValue('enterprise'),
      lifetime: getValue('lifetime'),
    };
  };

  const tableCategories: Category[] = [
    {
      key: 'core',
      label: categories.core,
      features: [
        {
          key: 'visualEditor',
          label: features.visualEditor,
          free: true,
          premium: true,
          enterprise: true,
          lifetime: true,
        },
        {
          key: 'distantDictionaries',
          label: features.distantDictionaries,
          free: true,
          premium: true,
          enterprise: true,
          lifetime: true,
        },
        {
          key: 'wordsAndLanguages',
          label: features.wordsAndLanguages,
          free: features.unlimited,
          premium: features.unlimited,
          enterprise: features.unlimited,
          lifetime: features.unlimited,
        },
      ],
    },
    {
      key: 'limits',
      label: categories.limits,
      features: PLAN_LIMIT_KEYS.filter((key) => key !== 'aiCredits').map(
        getLimitFeature
      ),
    },
    {
      key: 'ai',
      label: categories.ai,
      features: [
        {
          ...getLimitFeature('aiCredits'),
          lifetime: comparisonTable.ownAIProvider,
        },
      ],
    },
    {
      key: 'support',
      label: categories.support,
      features: [
        {
          key: 'singleSignOn',
          label: features.singleSignOn,
          free: getPlanLimits('free').hasSSO,
          premium: getPlanLimits('premium').hasSSO,
          enterprise: getPlanLimits('enterprise').hasSSO,
          lifetime: getPlanLimits('lifetime').hasSSO,
        },
        {
          key: 'premiumSupport',
          label: features.premiumSupport,
          free: false,
          premium: true,
          enterprise: true,
          lifetime: true,
        },
        {
          key: 'oneTimePayment',
          label: features.oneTimePayment,
          free: false,
          premium: false,
          enterprise: false,
          lifetime: true,
        },
      ],
    },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl py-16 md:py-24">
      <h2 className="px-4 text-center text-3xl leading-tight font-medium tracking-[-0.035em] text-balance md:text-4xl">
        {title}
      </h2>
      <ScrollFade orientation="horizontal" className="mt-10 px-4">
        <table className="w-full min-w-180 table-fixed border-separate border-spacing-0 text-base leading-snug">
          <thead>
            <tr>
              <td className="w-[28%]" />
              {PLAN_KEYS.map((plan) => (
                <th
                  key={plan}
                  scope="col"
                  className={cn(
                    'px-3 py-4 text-center text-lg font-medium',
                    plan === HIGHLIGHTED_PLAN &&
                      'rounded-t-2xl border-x border-t border-foreground/20 bg-card'
                  )}
                >
                  {planNames[plan]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableCategories.map((category, categoryIndex) => (
              <Fragment key={category.key}>
                <tr>
                  <th
                    scope="rowgroup"
                    className="pt-8 pb-3 text-start text-lg font-medium"
                  >
                    {category.label}
                  </th>
                  {PLAN_KEYS.map((plan) => (
                    <td
                      key={plan}
                      className={cn(
                        plan === HIGHLIGHTED_PLAN &&
                          'border-x border-foreground/20 bg-card'
                      )}
                    />
                  ))}
                </tr>
                {category.features.map((feature, featureIndex) => {
                  const isLastRow =
                    categoryIndex === tableCategories.length - 1 &&
                    featureIndex === category.features.length - 1;

                  return (
                    <tr key={feature.key}>
                      <th
                        scope="row"
                        className="border-t border-foreground/10 py-3.5 pe-4 text-start font-normal text-neutral"
                      >
                        {feature.label}
                      </th>
                      {PLAN_KEYS.map((plan) => (
                        <td
                          key={plan}
                          className={cn(
                            'border-t border-foreground/10 px-3 py-3.5 text-center',
                            plan === HIGHLIGHTED_PLAN &&
                              'border-x border-x-foreground/20 bg-card',
                            plan === HIGHLIGHTED_PLAN &&
                              isLastRow &&
                              'rounded-b-2xl border-b border-b-foreground/20'
                          )}
                        >
                          <Cell value={feature[plan]} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </ScrollFade>
    </section>
  );
};
