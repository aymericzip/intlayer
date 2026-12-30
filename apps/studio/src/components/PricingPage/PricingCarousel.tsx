import type { GetPricingResult } from '@intlayer/backend-contract/stripe';
import {
  useGetAffiliatePromoCode,
  useGetPricing,
  useUser,
} from '@intlayer/design-system/api';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { type FC, useEffect } from 'react';
import { type IntlayerNode, useIntlayer, useLocale } from 'react-intlayer';
import { useDate, useNumber } from 'react-intlayer/format';
import { formatOnboardUrl } from '#components/OnboardPage/formatOnboardUrl';
import { Steps } from '#components/OnboardPage/steps';
import { Period, Plans } from './data.content';
import { PlanCarousel } from './PlanCarousel';
import {
  formatPlanLimit,
  getPlanLimits,
  type LimitedPlan,
  PLAN_LIMIT_KEYS,
} from './planPoints';
import {
  findPlanPricing,
  getAnnualSaving,
  getDisplayedPrice,
  type PlanPricing,
} from './pricingCarousel.utils';
import { PricingColumn } from './PricingColumn';

type PricingCarouselProps = {
  pricings: GetPricingResult['data'];
  focusedPeriod: Period;
};

type PlanContent = {
  title: IntlayerNode<string>;
  badge?: IntlayerNode<string>;
  description: IntlayerNode<string>;
  priceLabel?: IntlayerNode<string>;
  checkPoint?: IntlayerNode<string>[];
  callToAction: {
    label: IntlayerNode<string>;
    text: IntlayerNode<string>;
  };
};

const SUBSCRIPTION_PLANS: Plans[] = [
  Plans.Free,
  Plans.Premium,
  Plans.Enterprise,
];
const LIFETIME_PLANS: Plans[] = [Plans.Free, Plans.Lifetime, Plans.Custom];

/** The middle plan faces the reader first. */
const DEFAULT_PLAN_INDEX = 1;

export const EXPERT_MEETING_URL = 'https://calendly.com/ay-pineau/new-meeting';

/** Plans that only the page itself stops from being bought. */
const PAID_PLANS: Plans[] = [Plans.Premium, Plans.Enterprise, Plans.Lifetime];

/** Limits of a plan, then what else it includes. */
const usePlanCheckPoints = (): ((plan: LimitedPlan) => string[]) => {
  const { locale } = useLocale();
  const { checkPoints, comparisonTable } = useIntlayer('pricing');
  const { features } = comparisonTable;

  return (plan) => [
    ...(plan === 'lifetime' ? [checkPoints.lifetimeAccess.value] : []),
    checkPoints.packages.value,
    checkPoints.visualEditor.value,
    checkPoints.distantDictionaries.value,
    ...PLAN_LIMIT_KEYS.flatMap((key) =>
      key === 'aiCredits' && getPlanLimits(plan).monthlyAICredits === 0
        ? [checkPoints.ownAIKey.value]
        : [
            `${features[key].value}: ${formatPlanLimit(plan, key, locale) ?? features.unlimited.value}`,
          ]
    ),
    ...(getPlanLimits(plan).hasSSO ? [features.singleSignOn.value] : []),
    ...(plan === 'free' ? [] : [checkPoints.premiumSupport.value]),
  ];
};

/** Plans of the selected period, with the prices of the promo code if any. */
export const PricingCarousel: FC<PricingCarouselProps> = ({
  focusedPeriod,
  pricings,
}) => {
  const { user } = useUser();
  const searchParams = useSearch({ strict: false });
  const navigate = useNavigate();
  const formatDate = useDate();
  const formatNumber = useNumber();
  const getCheckPoints = usePlanCheckPoints();
  const {
    pricing,
    priceFrequency,
    recommended,
    annualSaving,
    firstPayment,
    promotionEnds,
    promotionUsesLeft,
    licensesLeft,
    nextPrice,
  } = useIntlayer('pricing');

  const referralCode = searchParams.ref
    ? String(searchParams.ref).trim().toUpperCase()
    : undefined;
  const promoCode = searchParams.promoCode
    ? String(searchParams.promoCode).trim().toUpperCase()
    : undefined;

  const { data: affiliatePromo } = useGetAffiliatePromoCode(referralCode, {
    enabled: Boolean(referralCode && !promoCode),
  });

  useEffect(() => {
    if (affiliatePromo?.data && !promoCode) {
      navigate({
        search: ((previousSearch: Record<string, unknown>) => ({
          ...previousSearch,
          promoCode: affiliatePromo.data,
        })) as never,
      });
    }
  }, [affiliatePromo, promoCode, navigate]);

  const { data: discountedPricings, isFetching: isPriceLoading } =
    useGetPricing(
      { promoCode: searchParams.promoCode },
      { enabled: Boolean(searchParams.promoCode) }
    );

  const isLifetime = focusedPeriod === Period.Lifetime;
  const planContents = pricing[focusedPeriod] as unknown as Partial<
    Record<Plans, PlanContent>
  >;

  const currentPricings = discountedPricings?.data ?? pricings;

  const formatAmount = (cents: number, currency: string): string =>
    formatNumber(cents / 100, {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    });

  /** What a customer should know of a price: its end, and what follows. */
  const getPriceNotes = (price: PlanPricing | undefined): string[] => {
    if (!price) return [];

    const { promotion, remainingLicenses, nextTotal, currency } = price;
    const notes: string[] = [];

    if (promotion && !isLifetime) {
      notes.push(
        firstPayment({ price: formatAmount(price.finalTotal, currency) }).value
      );
    }
    if (promotion?.expiresAt) {
      notes.push(
        promotionEnds({
          date: formatDate(promotion.expiresAt, { dateStyle: 'long' }),
        }).value
      );
    }
    if (promotion?.remainingRedemptions !== undefined) {
      notes.push(
        promotionUsesLeft({ count: promotion.remainingRedemptions }).value
      );
    }
    if (remainingLicenses !== undefined) {
      notes.push(licensesLeft({ count: remainingLicenses }).value);
    }
    if (nextTotal !== undefined) {
      notes.push(nextPrice({ price: formatAmount(nextTotal, currency) }).value);
    }

    return notes;
  };

  const plans = (isLifetime ? LIFETIME_PLANS : SUBSCRIPTION_PLANS).flatMap(
    (plan) => {
      const content = planContents[plan];
      if (!content) return [];

      const price = findPlanPricing(currentPricings, plan, focusedPeriod);

      // Not on sale: every lifetime license is sold, for example
      if (!price && PAID_PLANS.includes(plan)) return [];

      const saving =
        focusedPeriod === Period.Yearly
          ? getAnnualSaving(currentPricings, plan)
          : 0;

      return [
        {
          key: plan,
          title: content.title.value,
          content,
          totalPrice: getDisplayedPrice(price?.finalTotal ?? 0, focusedPeriod),
          basePrice: getDisplayedPrice(
            price?.originalTotal ?? 0,
            focusedPeriod
          ),
          badge:
            saving > 0 ? annualSaving({ percentage: saving }) : content.badge,
          priceNotes: getPriceNotes(price),
          checkPoints:
            plan === Plans.Custom
              ? (content.checkPoint ?? []).map(({ value }) => value)
              : getCheckPoints(plan),
          url:
            plan === Plans.Custom
              ? EXPERT_MEETING_URL
              : formatOnboardUrl({
                  plan,
                  period: focusedPeriod,
                  step: user ? Steps.SetupOrganization : Steps.Registration,
                  otherParams: searchParams,
                }),
        },
      ];
    }
  );

  return (
    <PlanCarousel
      // Monthly and yearly share their plans: keep the selected one.
      key={isLifetime ? 'lifetime' : 'subscription'}
      plans={plans}
      defaultIndex={DEFAULT_PLAN_INDEX}
      renderPlan={(plan, { index, isActive, onSelect }) => (
        <PricingColumn
          title={plan.title}
          highlight={plan.key === Plans.Premium ? recommended : undefined}
          badge={plan.badge}
          totalPrice={plan.totalPrice}
          basePrice={plan.basePrice}
          isPriceLoading={isPriceLoading}
          unit="$"
          priceNotes={plan.priceNotes}
          period={priceFrequency[focusedPeriod]}
          description={plan.content.description}
          checkPoints={plan.checkPoints}
          previousCheckPoints={plans[index - 1]?.checkPoints}
          callToActionUrl={plan.url}
          callToActionLabel={plan.content.callToAction.label.value}
          callToActionText={plan.content.callToAction.text}
          priceLabel={plan.content.priceLabel}
          isActive={isActive}
          onSelect={onSelect}
        />
      )}
    />
  );
};
