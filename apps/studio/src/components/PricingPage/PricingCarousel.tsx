import type { GetPricingResult } from '@intlayer/backend-contract/stripe';
import {
  useGetAffiliatePromoCode,
  useGetPricing,
  useUser,
} from '@intlayer/design-system/api';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { type FC, useEffect } from 'react';
import { type IntlayerNode, useIntlayer } from 'react-intlayer';
import { formatOnboardUrl } from '#components/OnboardPage/formatOnboardUrl';
import { Steps } from '#components/OnboardPage/steps';
import { Period, Plans } from './data.content';
import { PlanCarousel } from './PlanCarousel';
import { getDisplayedPrice } from './pricingCarousel.utils';
import { PricingColumn } from './PricingColumn';

type PricingCarouselProps = {
  pricings: GetPricingResult['data'];
  focusedPeriod: Period;
};

type PlanContent = {
  title: IntlayerNode<string>;
  badge?: IntlayerNode<string>;
  description: IntlayerNode<string>;
  priceId?: IntlayerNode<string>;
  priceLabel?: IntlayerNode<string>;
  checkPoint: IntlayerNode<string>[];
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

const EXPERT_MEETING_URL = 'https://calendly.com/ay-pineau/new-meeting';

const PRICE_IDS: string[] = [
  import.meta.env.VITE_STRIPE_PREMIUM_YEARLY_PRICE_ID!,
  import.meta.env.VITE_STRIPE_PREMIUM_MONTHLY_PRICE_ID!,
  import.meta.env.VITE_STRIPE_ENTERPRISE_YEARLY_PRICE_ID!,
  import.meta.env.VITE_STRIPE_ENTERPRISE_MONTHLY_PRICE_ID!,
  import.meta.env.VITE_STRIPE_ONE_TIME_PAYMENT_PRICE_ID!,
];

/** Plans of the selected period, with the prices of the promo code if any. */
export const PricingCarousel: FC<PricingCarouselProps> = ({
  focusedPeriod,
  pricings,
}) => {
  const { user } = useUser();
  const searchParams = useSearch({ strict: false });
  const navigate = useNavigate();
  const { pricing, priceFrequency, recommended } = useIntlayer('pricing');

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
      { priceIds: PRICE_IDS, promoCode: searchParams.promoCode },
      { enabled: Boolean(searchParams.promoCode) }
    );

  const isLifetime = focusedPeriod === Period.Lifetime;
  const planContents = pricing[focusedPeriod] as unknown as Partial<
    Record<Plans, PlanContent>
  >;

  const plans = (isLifetime ? LIFETIME_PLANS : SUBSCRIPTION_PLANS).flatMap(
    (plan) => {
      const content = planContents[plan];
      if (!content) return [];

      const priceId = content.priceId?.value;
      const price = priceId
        ? (discountedPricings?.data?.[priceId] ?? pricings?.[priceId])
        : undefined;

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
          checkPoints: content.checkPoint.map(({ value }) => value),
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
          badge={plan.content.badge}
          totalPrice={plan.totalPrice}
          basePrice={plan.basePrice}
          isPriceLoading={isPriceLoading}
          unit="$"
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
