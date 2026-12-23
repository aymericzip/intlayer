import { logger } from '@logger';
import { PromoCodeModel } from '@schemas/promoCode.schema';
import { GenericError } from '@utils/errors';
import { retrievePlanInformation } from '@utils/plan';
import Stripe from 'stripe';
import type { Organization } from '@/types/organization.types';
import type { Plan } from '@/types/plan.types';
import { sendEmail } from './email.service';
import { getOrganizationById, updatePlan } from './organization.service';
import { getUserById } from './user.service';

export const addOrUpdateSubscription = async (
  subscriptionId: string,
  priceId: string,
  customerId: string,
  userId: string,
  organization: Organization,
  status: Plan['status']
): Promise<Plan | null> => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const user = await getUserById(userId);

  if (!user) {
    throw new GenericError('USER_NOT_FOUND', {
      userId,
    });
  }

  if (String(user.customerId) !== customerId) {
    (user.customerId as unknown as string) = customerId;
    await user.save();
  }

  const planInfo = retrievePlanInformation(priceId);

  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: 'active',
  });

  if (subscriptions.data.length >= 1) {
    // Active subscription exists; update it to the new plan
    const otherSubscriptionArray = subscriptions.data.filter(
      (subscription) => subscription.id !== subscriptionId
    );

    for (const subscription of otherSubscriptionArray) {
      await stripe.subscriptions.cancel(subscription.id);
    }
  }

  const isCanceled = status === 'canceled';

  const updatedOrganization = await updatePlan(organization, {
    creatorId: user.id,
    priceId: isCanceled ? undefined : priceId,
    customerId,
    subscriptionId: isCanceled ? undefined : subscriptionId,
    type: isCanceled ? 'FREE' : planInfo.type,
    period: isCanceled ? undefined : planInfo.period,
    status: isCanceled ? 'active' : status,
  });

  if (!updatedOrganization) {
    throw new GenericError('ORGANIZATION_UPDATE_FAILED', {
      organizationId: organization.id,
    });
  }

  logger.info(
    `Plan updated for organization ${organization.id} - ${planInfo.type} - ${planInfo.period}`
  );

  return updatedOrganization.plan ?? null;
};

/**
 * Whether a Stripe subscription event may change the organization's plan.
 * Only the current subscription, or one that just became paid, may: other
 * events come from abandoned checkouts or replaced plans, and applying them
 * would overwrite or downgrade a paid plan.
 */
export const isRelevantForPlan = (
  plan: Pick<Plan, 'subscriptionId'> | undefined,
  subscriptionId: string,
  status: Plan['status']
): boolean =>
  status === 'active' ||
  status === 'trialing' ||
  plan?.subscriptionId === subscriptionId;

/** Reads the client secret of a subscription's first invoice (needs `latest_invoice.confirmation_secret` expanded). */
export const getSubscriptionClientSecret = (
  subscription: Stripe.Subscription
): string | undefined => {
  const latestInvoice = subscription.latest_invoice;

  if (!latestInvoice || typeof latestInvoice === 'string') return undefined;

  return latestInvoice.confirmation_secret?.client_secret ?? undefined;
};

/**
 * Returns the customer's pending (`incomplete`) subscription for the same
 * price and coupon, so reopening the checkout reuses it instead of creating a
 * new one. Every other pending subscription is canceled: left alone they pile
 * up and expire as `incomplete_expired`.
 */
export const reusePendingSubscription = async (
  stripe: Stripe,
  customerId: string,
  priceId: string,
  couponId: string | null
): Promise<Stripe.Subscription | null> => {
  const pendingSubscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: 'incomplete',
    expand: ['data.latest_invoice.confirmation_secret'],
  });

  let reusableSubscription: Stripe.Subscription | null = null;

  for (const subscription of pendingSubscriptions.data) {
    const isSameCheckout =
      !reusableSubscription &&
      subscription.metadata?.priceId === priceId &&
      (subscription.metadata?.couponId ?? '') === (couponId ?? '') &&
      Boolean(getSubscriptionClientSecret(subscription));

    if (isSameCheckout) {
      reusableSubscription = subscription;
      continue;
    }

    try {
      await stripe.subscriptions.cancel(subscription.id);
    } catch (error) {
      logger.warn(
        `Could not cancel pending subscription ${subscription.id}: ${error}`
      );
    }
  }

  return reusableSubscription;
};

/**
 * Lifetime counterpart of `reusePendingSubscription`: reuses the customer's
 * unpaid lifetime PaymentIntent for the same price and amount, and cancels the
 * other unpaid ones.
 */
export const reusePendingLifetimePaymentIntent = async (
  stripe: Stripe,
  customerId: string,
  priceId: string,
  amount: number
): Promise<Stripe.PaymentIntent | null> => {
  const paymentIntents = await stripe.paymentIntents.list({
    customer: customerId,
    limit: 100,
  });

  const pendingPaymentIntents = paymentIntents.data.filter(
    (paymentIntent) =>
      paymentIntent.metadata?.purchaseType === 'lifetime' &&
      paymentIntent.status === 'requires_payment_method'
  );

  let reusablePaymentIntent: Stripe.PaymentIntent | null = null;

  for (const paymentIntent of pendingPaymentIntents) {
    const isSameCheckout =
      !reusablePaymentIntent &&
      paymentIntent.metadata?.priceId === priceId &&
      paymentIntent.amount === amount &&
      Boolean(paymentIntent.client_secret);

    if (isSameCheckout) {
      reusablePaymentIntent = paymentIntent;
      continue;
    }

    try {
      await stripe.paymentIntents.cancel(paymentIntent.id);
    } catch (error) {
      logger.warn(
        `Could not cancel pending payment intent ${paymentIntent.id}: ${error}`
      );
    }
  }

  return reusablePaymentIntent;
};

export const cancelSubscription = async (
  subscriptionId: string | undefined, // Changed to optional
  organizationId: Organization['id'] | string
): Promise<Plan | null> => {
  const organization = await getOrganizationById(organizationId);

  if (!organization) {
    throw new GenericError('ORGANIZATION_NOT_FOUND', {
      organizationId,
    });
  }

  // If there is no plan, we consider it already "canceled" or free.
  // We can return a default free plan or just null.
  if (!organization.plan) {
    return {
      type: 'FREE',
      status: 'active',
    } as Plan;
  }

  const updatedOrganization = await updatePlan(organization, {
    status: 'active',
    type: 'FREE',
    period: undefined,
    subscriptionId: undefined,
    priceId: undefined,
  });

  if (!updatedOrganization) {
    throw new GenericError('ORGANIZATION_UPDATE_FAILED', {
      organizationId: organization.id,
    });
  }

  logger.info(
    `Cancelled plan for organization ${updatedOrganization.id} - ${updatedOrganization.plan?.type} - ${updatedOrganization.plan?.period}${subscriptionId ? ` (Subscription ID: ${subscriptionId})` : ''}`
  );

  return updatedOrganization.plan ?? null;
};

export const changeSubscriptionStatus = async (
  subscriptionId: string,
  status: Plan['status'],
  userId: string,
  organizationId: string
): Promise<Plan | null> => {
  const organization = await getOrganizationById(organizationId);

  if (!organization) {
    throw new GenericError('ORGANIZATION_NOT_FOUND', {
      userId,
      subscriptionId,
    });
  }

  if (!organization.plan) {
    throw new GenericError('ORGANIZATION_PLAN_NOT_FOUND', {
      userId,
      subscriptionId,
      organizationId: organization.id,
    });
  }

  const isCanceled = status === 'canceled';

  const updatedOrganization = await updatePlan(
    organization,
    isCanceled
      ? {
          status: 'active',
          type: 'FREE',
          period: undefined,
          subscriptionId: undefined,
          priceId: undefined,
        }
      : {
          status,
          subscriptionId,
        }
  );

  if (!updatedOrganization) {
    throw new GenericError('ORGANIZATION_UPDATE_FAILED', {
      organizationId: organization.id,
    });
  }

  const user = await getUserById(userId);

  if (!user) {
    throw new GenericError('USER_NOT_FOUND', {
      userId,
      subscriptionId,
    });
  }

  logger.info(
    `Updated plan status for organization ${organization.id} - Status: ${status}`
  );

  const emailData = {
    to: user.email,
    username: user.name,
    email: user.email,
    planName:
      updatedOrganization?.plan?.type ?? organization.plan?.type ?? 'Unknown',
    date: new Date().toLocaleDateString(),
    link: `${process.env.STUDIO_URL}/dashboard`,
    billingLink: `${process.env.STUDIO_URL}/organization`,
  };

  switch (status) {
    case 'active':
      await sendEmail({
        ...emailData,
        type: 'subscriptionPaymentSuccess',
        organizationName: organization.name,
        subscriptionStartDate: emailData.date,
        manageSubscriptionLink: emailData.link,
        billingLink: emailData.billingLink,
      });
      break;
    case 'canceled':
      await sendEmail({
        ...emailData,
        type: 'subscriptionPaymentCancellation',
        organizationName: organization.name,
        cancellationDate: emailData.date,
        reactivateLink: emailData.link,
        billingLink: emailData.billingLink,
      });
      break;
    case 'incomplete':
      await sendEmail({
        ...emailData,
        type: 'subscriptionPaymentError',
        organizationName: organization.name,
        errorDate: emailData.date,
        retryPaymentLink: emailData.link,
        billingLink: emailData.billingLink,
      });
      break;
    default:
      logger.warn(`Unhandled subscription status: ${status}`);
  }

  return updatedOrganization.plan ?? null;
};

export const getCouponId = async (
  promoCode: string
): Promise<{ couponId: string | null; affiliateId?: string }> => {
  if (!promoCode) return { couponId: null };

  try {
    // 1. Check our DB first
    const dbCode = await PromoCodeModel.findOne({
      code: promoCode.toUpperCase(),
      active: true,
    });
    if (dbCode) {
      return {
        couponId: dbCode.stripeCouponId,
        affiliateId: dbCode.affiliateId
          ? String(dbCode.affiliateId)
          : undefined,
      };
    }

    // 2. Fall back to direct Stripe lookup (backwards compat)
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const coupons = await stripe.coupons.list();
    const match = coupons.data.find((c) => c.name === promoCode);
    return { couponId: match ? match.id : null };
  } catch (error) {
    logger.error('Error retrieving coupon:', error);
    return { couponId: null };
  }
};

export type PricingResult = Record<
  string,
  {
    originalTotal: number;
    discountApplied: number;
    discountType: 'amount' | 'percentage' | null;
    finalTotal: number;
    currency: string;
    planType: 'premium' | 'enterprise' | 'one_time' | 'unknown';
    period: 'monthly' | 'yearly' | 'one_time' | 'unknown';
  }
>;

export const getPricing = async (
  priceIds?: string[],
  promoCode?: string
): Promise<PricingResult> => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  try {
    const idsToFetch =
      priceIds && priceIds.length > 0
        ? priceIds
        : ([
            process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID,
            process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID,
            process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID,
            process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID,
            process.env.STRIPE_ONE_TIME_PAYMENT_PRICE_ID,
          ].filter(Boolean) as string[]);

    // Fetch all price objects, skipping any that fail (e.g. unset / invalid
    // env IDs). One bad ID should not break pricing for the entire page.
    const priceResults = await Promise.allSettled(
      idsToFetch.map((priceId) => stripe.prices.retrieve(priceId))
    );

    const prices = priceResults
      .map((result, index) => {
        if (result.status === 'fulfilled') return result.value;
        logger.warn(
          `Skipping price ${idsToFetch[index]} — retrieval failed: ${
            (result.reason as Error)?.message ?? 'unknown error'
          }`
        );
        return null;
      })
      .filter((price): price is NonNullable<typeof price> => price !== null);

    // Calculate the total amount before discount (to help with proportional distribution if needed)
    const totalAmount = prices.reduce(
      (sum, price) => sum + (price?.unit_amount ?? 0),
      0
    );

    // Retrieve the discount (if promo code is provided)
    let discountAmount = 0;
    let discountType: 'amount' | 'percentage' | null = null;

    if (promoCode) {
      const { couponId } = await getCouponId(promoCode);
      if (couponId) {
        try {
          const coupon = await stripe.coupons.retrieve(couponId);
          if (coupon.amount_off) {
            discountAmount = coupon.amount_off;
            discountType = 'amount';
          } else if (coupon.percent_off) {
            discountAmount = coupon.percent_off;
            discountType = 'percentage';
          }
        } catch (err) {
          logger.warn(`Failed to retrieve coupon ${couponId}: ${err}`);
        }
      }
    }

    // Build the result for each priceId
    const results: PricingResult = {};

    for (const price of prices) {
      if (!price?.id || !price?.unit_amount) {
        continue; // Skip any invalid price
      }

      const originalTotal = price?.unit_amount;
      let appliedDiscount = 0;
      let finalTotal = originalTotal;

      // Apply discount based on the discount type
      if (discountType === 'percentage' && discountAmount > 0) {
        // percentage-based discount
        appliedDiscount = (originalTotal * discountAmount) / 100;
        finalTotal = originalTotal - appliedDiscount;
      } else if (
        discountType === 'amount' &&
        totalAmount > 0 &&
        discountAmount > 0
      ) {
        // fixed amount discount - distribute proportionally
        const proportion = originalTotal / totalAmount;
        appliedDiscount = discountAmount * proportion;
        finalTotal = originalTotal - appliedDiscount;
      }

      // Prevent final total from going negative due to rounding
      finalTotal = Math.max(finalTotal, 0);

      let planType: 'premium' | 'enterprise' | 'one_time' | 'unknown' =
        'unknown';
      let period: 'monthly' | 'yearly' | 'one_time' | 'unknown' = 'unknown';

      if (price.id === process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID) {
        planType = 'premium';
        period = 'yearly';
      } else if (price.id === process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID) {
        planType = 'premium';
        period = 'monthly';
      } else if (price.id === process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID) {
        planType = 'enterprise';
        period = 'yearly';
      } else if (price.id === process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID) {
        planType = 'enterprise';
        period = 'monthly';
      } else if (price.id === process.env.STRIPE_ONE_TIME_PAYMENT_PRICE_ID) {
        planType = 'one_time';
        period = 'one_time';
      }

      results[price.id] = {
        originalTotal: originalTotal,
        discountApplied: appliedDiscount,
        discountType,
        finalTotal: finalTotal,
        currency: price.currency,
        planType,
        period,
      };
    }

    return results;
  } catch (error) {
    logger.error('Error calculating pricing per priceId:', error);
    throw new Error('Failed to calculate pricing breakdown.');
  }
};
