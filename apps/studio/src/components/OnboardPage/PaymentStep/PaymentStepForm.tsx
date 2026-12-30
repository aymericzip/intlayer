import type { OfferPlan } from '@intlayer/backend-contract/stripe';
import {
  useGetAffiliatePromoCode,
  useGetSubscription,
  useSession,
} from '@intlayer/design-system/api';
import { Button, MagneticButton } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { H3 } from '@intlayer/design-system/headers';
import { ShoppingCart } from '@intlayer/design-system/icons';
import { Label } from '@intlayer/design-system/label';
import { Link } from '@intlayer/design-system/link';
import { Loader } from '@intlayer/design-system/loader';
import { App_Pricing_Path } from '@intlayer/design-system/routes';
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { type Appearance, loadStripe } from '@stripe/stripe-js';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { type FC, type SubmitEvent, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import type Stripe from 'stripe';
import { useTheme } from '#/providers/ThemeProvider';
import { AuthPanel } from '#components/Auth/AuthPanel';
import { type Period, Plans } from '#components/PricingPage/data.content';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { StepLayout } from '../StepLayout';
import { Steps } from '../steps';
import { useStep } from '../useStep';

type PaymentDetailsProps = {
  plan: Plans;
  period: Period;
  invoice?: Stripe.Invoice;
  paymentIntent?: Stripe.PaymentIntent;
};

const PaymentDetails: FC<PaymentDetailsProps> = ({
  plan,
  period,
  invoice,
  paymentIntent,
}) => {
  const { pricing, period: periodContent } = useIntlayer('pricing');
  const { title, description } = (pricing as any)[period]?.[plan] ?? {};
  const subtotal = invoice
    ? invoice.subtotal / 100
    : (paymentIntent?.amount ?? 0) / 100;
  const total = invoice
    ? invoice.total / 100
    : (paymentIntent?.amount ?? 0) / 100;

  const hasDiscount = subtotal !== total;

  return (
    <>
      <H3 className="mt-4 text-center" itemProp="name">
        {title}
      </H3>
      <div className="mb-6 flex flex-col justify-center gap-3">
        <span className="relative m-auto text-center text-4xl font-bold">
          <span itemProp="price" className="hidden">
            {total.toFixed(2)}
          </span>
          <span>{total.toFixed(2).split('.')[0]}</span>
          <span className="text-2xl">
            {`.${total.toFixed(2).split('.')[1]}`}
          </span>
          <span className="text-lg" itemProp="priceCurrency">
            $
          </span>

          {hasDiscount && (
            <span className="absolute inset-s-full top-1/5 m-auto scale-80 text-center text-2xl font-bold text-neutral">
              <span className="absolute inset-s-0 top-1/2 h-0.5 w-full bg-neutral" />

              <span itemProp="price" className="hidden">
                {subtotal.toFixed(2)}
              </span>
              <span>{subtotal.toFixed(2).split('.')[0]}</span>
              <span className="text-xl">
                {`.${subtotal.toFixed(2).split('.')[1]}`}
              </span>
              <span className="text-base" itemProp="priceCurrency">
                $
              </span>
            </span>
          )}
        </span>

        <span
          className="text-center text-lg text-neutral"
          itemProp="priceValidUntil"
        >
          {periodContent[period]}
        </span>
      </div>

      <span
        className="justify-center text-xs text-neutral"
        itemProp="description"
      >
        {description}
      </span>
    </>
  );
};

export const PaymentStepContent: FC<PaymentDetailsProps> = ({
  plan,
  period,
  invoice,
  paymentIntent,
}) => {
  const { goNextStep, goToStep, nextUrl } = useStep();
  const {
    youReOrganizationIsAlreadySubscribed,
    pickANewProductButton,
    paymentDetails,
    morePaymentOptions,
    error,
  } = useIntlayer('payment-step');
  const [isLoading, setIsLoading] = useState(false);
  const [paymentErrorMessage, setPaymentErrorMessage] = useState<string>();
  const { track } = useTracker();
  const [isPaymentElementReady, setIsPaymentElementReady] = useState(false);
  const navigate = useLocalizedNavigate();
  const search = useSearch({ strict: false }) as any;
  const { session } = useSession();

  const stripe = useStripe();
  const elements = useElements();

  const planData = session?.organization?.plan;

  const isPlanValid =
    planData &&
    planData?.type.toUpperCase() === plan.toUpperCase() &&
    planData.status === 'active';

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isPlanValid) {
      goNextStep();
      return;
    }

    if (!stripe || !elements) {
      // Stripe.js hasn't yet loaded.
      return;
    }

    // Ensure the Payment Element is mounted before confirming
    const mountedPaymentElement = elements.getElement(PaymentElement);
    if (!mountedPaymentElement) {
      console.error('PaymentElement is not mounted yet.');
      return;
    }

    track('payment_submitted');
    setIsLoading(true);
    setPaymentErrorMessage(undefined);

    // Card payments (3DS included) confirm in place; Stripe only redirects
    // to `return_url` for payment methods that require it.
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}${nextUrl}`,
      },
      redirect: 'if_required',
    });

    setIsLoading(false);

    if (result.error) {
      // Stripe localizes the message (declined card, failed 3DS, …)
      setPaymentErrorMessage(result.error.message ?? error.value);
      return;
    }

    track('subscription_paid');
    goNextStep();
  };

  const isSubmitDisabled =
    isLoading || (!isPlanValid && !isPaymentElementReady);

  return (
    <form
      onSubmit={onSubmit}
      autoComplete="on"
      className="flex flex-col gap-6"
      method="post"
    >
      <StepLayout
        onGoToPreviousStep={() => goToStep(Steps.SetupOrganization)}
        isLoading={isLoading}
        disabled={isSubmitDisabled}
      >
        <Label>{paymentDetails.title}</Label>
        <Container
          border
          padding="xl"
          roundedSize="3xl"
          transparency="full"
          gap="xl"
        >
          <PaymentDetails
            plan={plan}
            period={period}
            invoice={invoice}
            paymentIntent={paymentIntent}
          />
        </Container>

        {isPlanValid ? (
          <>
            <span className="text-center text-base">
              {youReOrganizationIsAlreadySubscribed.title}
            </span>
            <Button
              label={pickANewProductButton.label.value}
              color="text"
              Icon={ShoppingCart}
              onClick={() =>
                navigate({
                  to: App_Pricing_Path,
                  search: { ref: search.ref, promoCode: search.promoCode },
                })
              }
            >
              {pickANewProductButton.text}
            </Button>
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <PaymentElement onReady={() => setIsPaymentElementReady(true)} />
            {paymentErrorMessage && (
              <span role="alert" className="text-sm text-error">
                {paymentErrorMessage}
              </span>
            )}
            {invoice?.hosted_invoice_url && nextUrl && (
              <Link
                label={morePaymentOptions.value}
                href={`${invoice.hosted_invoice_url}?return_url=${encodeURIComponent(`${window.location.origin}${nextUrl}`)}`}
                target="_blank"
                rel="noreferrer"
                color="text"
                className="ms-auto"
              >
                {morePaymentOptions}
              </Link>
            )}
          </div>
        )}
      </StepLayout>
    </form>
  );
};

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY!);

/** Plans paid online, by their name in the URL. */
const isOfferPlan = (plan: Plans): plan is Plans & OfferPlan =>
  plan !== Plans.Free && plan !== Plans.Custom;

type PaymentStepContentProps = {
  plan: Plans;
  period: Period;
};

export const PaymentStepForm: FC<PaymentStepContentProps> = ({
  plan,
  period,
}) => {
  const {
    title,
    incorrectProductMessage,
    invalidPaymentRequestMessage,
    pickANewProductButton,
  } = useIntlayer('payment-step');

  const { resolvedTheme } = useTheme();
  const navigate = useLocalizedNavigate();
  const routerNavigate = useNavigate();
  const search = useSearch({ strict: false }) as any;
  const promoCode = search.promoCode ?? undefined;
  const referralCode = search.ref
    ? String(search.ref).trim().toUpperCase()
    : undefined;

  const { data: affiliatePromo, isFetched: isAffiliatePromoFetched } =
    useGetAffiliatePromoCode(referralCode, {
      enabled: Boolean(referralCode && !promoCode),
    });

  // The affiliate promo code is pushed into the URL once fetched: wait for it,
  // otherwise a checkout without the discount is started first.
  const isWaitingForAffiliatePromo =
    Boolean(referralCode && !promoCode) &&
    (!isAffiliatePromoFetched || Boolean(affiliatePromo?.data));

  useEffect(() => {
    if (affiliatePromo?.data && !promoCode) {
      routerNavigate({
        search: ((prev: any) => ({
          ...prev,
          promoCode: affiliatePromo.data,
        })) as any,
      });
    }
  }, [affiliatePromo, promoCode, routerNavigate]);

  const offerPlan = isOfferPlan(plan) ? plan : undefined;

  const { data, isLoading: isSubscriptionLoading } = useGetSubscription(
    {
      plan: offerPlan!,
      period,
      promoCode,
      referralCode,
    },
    { enabled: Boolean(offerPlan) && !isWaitingForAffiliatePromo }
  );
  const isLoading = isSubscriptionLoading || isWaitingForAffiliatePromo;

  if (!offerPlan) {
    return (
      <AuthPanel
        glyph="card"
        title={title}
        description={incorrectProductMessage}
      >
        <MagneticButton
          label={pickANewProductButton.label.value}
          color="text"
          isFullWidth
          onClick={() => navigate({ to: App_Pricing_Path })}
        >
          {pickANewProductButton.text}
        </MagneticButton>
      </AuthPanel>
    );
  }

  const invoice = data?.data?.subscription?.latest_invoice as
    | (Stripe.Invoice & { confirmation_secret?: { client_secret: string } })
    | undefined;
  const paymentIntent = data?.data?.paymentIntent as
    | Stripe.PaymentIntent
    | undefined;
  const clientSecret =
    data?.data?.clientSecret ?? invoice?.confirmation_secret?.client_secret;

  const isDarkMode = resolvedTheme === 'dark';

  const appearance = isDarkMode ? appearanceDark : appearanceLight;

  return (
    <AuthPanel glyph="card" title={title} size="lg">
      <Loader isLoading={isLoading}>
        {clientSecret ? (
          <Elements
            // `clientSecret` is immutable once mounted: remount on change
            key={clientSecret}
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance,
            }}
          >
            <PaymentStepContent
              plan={plan}
              period={period}
              invoice={invoice}
              paymentIntent={paymentIntent}
            />
          </Elements>
        ) : (
          <Container
            className="gap-6 p-6 text-sm text-error"
            background="none"
            border
            roundedSize="3xl"
          >
            <span>{invalidPaymentRequestMessage}</span>
            <Button
              label={pickANewProductButton.label.value}
              color="text"
              Icon={ShoppingCart}
              onClick={() =>
                navigate({
                  to: App_Pricing_Path,
                  search: { ref: search.ref, promoCode: search.promoCode },
                })
              }
            >
              {pickANewProductButton.text}
            </Button>
          </Container>
        )}
      </Loader>
    </AuthPanel>
  );
};

const appearanceLight: Appearance = {
  theme: 'flat',
  variables: {
    fontFamily: 'Inter, sans-serif',
    fontSizeBase: '1rem',
    borderRadius: '0.75rem',

    colorBackground: 'transparent',
    colorText: 'rgba(18, 18, 18, 1)',
    colorDanger: 'rgba(181, 24, 13, 1)',
  },
  rules: {
    '.AccordionItem': {
      backgroundColor: 'transparent',
      color: 'rgba(18, 18, 18, 1)',
      border: '1px solid rgba(18, 18, 18, 1)',
    },
    '.AccordionItem--selected': {
      backgroundColor: 'transparent',
      color: 'rgba(18, 18, 18, 1)',
    },
    '.TabIcon': {
      fill: 'rgba(18, 18, 18, 1)',
    },

    '.Block': {
      backgroundColor: 'transparent',
    },
    '.Input': {
      border: 'none',
      backgroundColor: 'rgba(249, 249, 249, 1)',
      color: 'rgba(18, 18, 18, 1)',
      borderRadius: '0.75rem',
      padding: '0.5rem 1rem',
      fontSize: '1rem',
      boxShadow: 'none',
      outline: 'none',
      marginTop: '0.5rem',
      marginBottom: '0.5rem',
    },
    '.Input:hover': {
      boxShadow: '0 0 0 3px rgba(18, 18, 18, 0.2)',
    },
    '.Input:focus': {
      boxShadow: '0 0 0 4px rgba(18, 18, 18, 0.2)',
    },
    '.Input:focus-visible': {
      outline: 'none',
      boxShadow: '0 0 0 4px rgba(18, 18, 18, 0.2)',
    },

    '.Input:disabled': {
      opacity: '0.5',
      cursor: 'not-allowed',
    },
    '.Label': {
      fontSize: '1rem',
      fontWeight: '700',
      lineHeight: '1',
      color: 'rgba(18, 18, 18, 1)',
      margin: '1rem 0',
    },
    '.Label--disabled': {
      cursor: 'not-allowed',
      opacity: '0.7',
    },
  },
};

const appearanceDark: Appearance = {
  theme: 'flat',
  variables: {
    fontFamily: 'Inter, sans-serif',
    fontSizeBase: '1rem',
    borderRadius: '0.75rem',
    colorBackground: 'transparent',
    colorText: 'rgba(246, 246, 246, 1)',
    colorDanger: 'rgba(255, 88, 77, 1)',
  },
  rules: {
    '.AccordionItem': {
      backgroundColor: 'transparent',
      color: 'rgba(93, 93, 93, 1)',
    },
    '.AccordionItem--selected': {
      backgroundColor: 'transparent',
      color: 'rgba(246, 246, 246, 1)',
    },
    '.TabIcon': {
      fill: 'rgba(246, 246, 246, 1)',
    },

    '.Block': {
      backgroundColor: 'transparent',
    },
    '.Input': {
      border: 'none',
      backgroundColor: 'rgba(61, 61, 61, 1)',
      color: 'rgba(246, 246, 246, 1)',
      borderRadius: '0.75rem',
      padding: '0.5rem 1rem',
      fontSize: '1rem',
      boxShadow: 'none',
      outline: 'none',
      marginTop: '0.5rem',
      marginBottom: '0.5rem',
    },

    '.Input:hover': {
      // Matches hover:ring-3 ring-text/20
      boxShadow: '0 0 0 3px rgba(255, 245, 237, 0.2)',
    },
    '.Input:focus': {
      // Matches focus-within:ring-4 ring-text/20
      boxShadow: '0 0 0 4px rgba(255, 245, 237, 0.2)',
    },
    '.Input:focus-visible': {
      // Catches browsers that apply default blue rings
      outline: 'none',
      boxShadow: '0 0 0 4px rgba(255, 245, 237, 0.2)',
    },

    '.Input:disabled': {
      opacity: '0.5',
      cursor: 'not-allowed',
    },
    '.Label': {
      fontSize: '1rem', // text-sm
      fontWeight: '700', // font-medium
      lineHeight: '1', // leading-none
      color: 'rgba(255, 245, 237, 1)', // Match input text color
      margin: '1rem 0',
    },
    '.Label--disabled': {
      cursor: 'not-allowed',
      opacity: '0.7',
    },
  },
};
