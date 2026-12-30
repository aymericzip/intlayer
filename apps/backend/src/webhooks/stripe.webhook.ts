import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import { markAffiliateActive } from '@services/affiliate.service';
import {
  payCommission,
  payOutstandingCommissions,
  type RefundedPayment,
  type ReferredPayment,
  recordCommission,
  refundCommission,
} from '@services/affiliateCommission.service';
import * as emailService from '@services/email.service';
import { getOrganizationById } from '@services/organization.service';
import { recordRedemption } from '@services/pricing/promotion.service';
import {
  addOrUpdateSubscription,
  cancelSubscription,
  changeSubscriptionStatus,
  isRelevantForPlan,
} from '@services/subscription.service';
import { getUserById } from '@services/user.service';
import { GenericError } from '@utils/errors';
import { getPlanName } from '@utils/plan';
import type { FastifyReply, FastifyRequest } from 'fastify';
import Stripe from 'stripe';
import type { Plan } from '@/types/plan.types';

type SubscriptionMetadata = {
  locale: Locale; // Localization setting (e.g., 'en', 'fr', 'es')
  userId: string; // ID of the user associated with the subscription
  organizationId: string; // ID of the organization associated with the subscription
};

/**
 * Stripe webhook handler for processing subscription and invoice events.
 * @param req - Fastify request object.
 * @param reply - Fastify response object.
 */
export const stripeWebhook = async (
  req: FastifyRequest,
  reply: FastifyReply
) => {
  // Initialize the Stripe client with the secret key
  if (!process.env.STRIPE_SECRET_KEY) {
    logger.error('STRIPE_SECRET_KEY is missing');
    reply.status(500).send('Configuration Error');
    return;
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET; // Webhook secret for verifying event signatures
  const sig = req.headers['stripe-signature'] as string; // Retrieve the signature from the webhook request headers

  if (!endpointSecret) {
    logger.error('STRIPE_WEBHOOK_SECRET is missing');
    reply.status(500).send('Configuration Error');
    return;
  }

  if (!sig) {
    logger.error('Stripe signature is missing');
    reply.status(400).send('Webhook Error: Missing signature');
    return;
  }

  let event: Stripe.Event;

  // Verify the webhook signature to ensure the request is authentic
  try {
    // Pass the raw buffer attached by the custom parser, not request.body
    const rawBody = (req as any).rawBody;

    if (!rawBody) {
      throw new Error('Raw body is missing from request');
    }

    event = await stripe.webhooks.constructEventAsync(
      rawBody as string | Buffer,
      sig,
      endpointSecret
    );
  } catch (err) {
    logger.error(
      `Webhook signature verification failed: ${(err as Error).message}`
    );
    // Respond with a 400 status code if the signature verification fails
    reply.status(400).send(`Webhook Error: ${(err as Error).message}`);
    return;
  }

  // Utility function to extract metadata from a Stripe customer
  const extractMetadata = async (customerId: string) => {
    const customer = await stripe.customers.retrieve(customerId); // Retrieve customer details from Stripe
    const metadata = (customer as Stripe.Customer)
      .metadata as SubscriptionMetadata; // Return the metadata object
    return metadata;
  };

  // Records and pays the commission of a payment, whichever events report it
  const handleReferredPayment = async (
    organizationName: string,
    referredPayment: ReferredPayment
  ) => {
    const commission = await recordCommission(referredPayment);
    if (!commission) return;

    await payCommission(commission);

    // The email announces a new customer: renewals do not send it
    if (!commission.isConversion) return;

    const { affiliate, payment } = commission;
    const affiliateUser = await getUserById(String(affiliate.userId));
    if (!affiliateUser) return;

    await emailService.sendEmail({
      type: 'affiliateConversion',
      to: affiliateUser.email,
      commissionRate: payment.commissionRate,
      commissionAmount: payment.commissionAmount,
      commissionCurrency: payment.currency,
      organizationName,
      dashboardLink: `${process.env.STUDIO_URL}/affiliation`,
    });
  };

  // Deducts a refund or a lost dispute from the commission of the payment
  const handleRefundedPayment = async (
    paymentIntent: string | Stripe.PaymentIntent | null,
    amounts: Pick<RefundedPayment, 'refundedAmount' | 'disputedAmount'>
  ) => {
    const paymentIntentId =
      typeof paymentIntent === 'string' ? paymentIntent : paymentIntent?.id;
    if (!paymentIntentId) return;

    const { data: invoicePayments } = await stripe.invoicePayments.list({
      payment: { type: 'payment_intent', payment_intent: paymentIntentId },
      expand: ['data.invoice'],
      limit: 1,
    });
    const invoice = invoicePayments[0]?.invoice as Stripe.Invoice | undefined;

    // One-time purchases have no invoice
    if (!invoice?.id) {
      await refundCommission({
        paymentId: paymentIntentId,
        subscriptionId: paymentIntentId,
        isFirstPayment: true,
        ...amounts,
      });
      return;
    }

    const subscription = invoice.parent?.subscription_details?.subscription;

    await refundCommission({
      paymentId: invoice.id,
      subscriptionId:
        typeof subscription === 'string' ? subscription : subscription?.id,
      isFirstPayment: invoice.billing_reason === 'subscription_create',
      ...amounts,
    });
  };

  // Handles subscription-related events (creation, update, deletion)
  const handleSubscriptionEvent = async (
    subscription: Stripe.Subscription,
    statusOverride?: Plan['status'] // Optionally override the subscription status
  ) => {
    const { id: subscriptionId, customer } = subscription;
    const priceId = subscription.items.data[0]?.price?.id; // Extract the price ID from subscription items

    if (!customer) {
      throw new GenericError('STRIPE_SUBSCRIPTION_NO_CUSTOMER');
    }

    const customerId = customer as string;
    const { locale, userId, organizationId } =
      await extractMetadata(customerId); // Extract metadata from the customer

    // Set localization in request locals if available
    if (locale && req.intlayer) {
      req.intlayer.locale = locale;
    }

    const organization = await getOrganizationById(organizationId); // Fetch organization details by ID

    if (!organization) {
      throw new GenericError('ORGANIZATION_NOT_FOUND');
    }

    const user = await getUserById(userId);

    if (!user) {
      throw new GenericError('USER_NOT_FOUND');
    }

    const status: Plan['status'] =
      statusOverride ?? (subscription.status as Plan['status']); // Use the provided status override or the subscription's status

    if (!isRelevantForPlan(organization.plan, subscriptionId, status)) {
      logger.info(
        `Ignored ${status} subscription ${subscriptionId}: not the plan of organization ${organizationId}`
      );
      return;
    }

    // Snapshot the previous plan state (organization is fetched before the
    // update) so notification emails are only sent when the status actually
    // transitions — customer.subscription.updated fires repeatedly.
    const previousStatus = organization.plan?.status;
    const isSameSubscription =
      organization.plan?.subscriptionId === subscriptionId;
    const statusChanged = !isSameSubscription || previousStatus !== status;

    // Update or create a subscription record in the database
    const updatedPlan = await addOrUpdateSubscription(
      subscriptionId,
      priceId!,
      customerId,
      userId,
      organization,
      status
    );

    if (status === 'active' && statusChanged) {
      await emailService.sendEmail({
        type: 'subscriptionPaymentSuccess',
        to: user.email,
        email: user.email,
        subscriptionStartDate: new Date().toLocaleDateString(),
        manageSubscriptionLink: `${process.env.STUDIO_URL}/organization`,
        username: user.name,
        organizationName: organization.name,
        planName: getPlanName(updatedPlan),
        billingLink: `${process.env.STUDIO_URL}/organization`,
      });
      await emailService.sendEmail({
        type: 'subscriptionPaymentSuccess',
        to: 'contact@intlayer.org',
        email: user.email,
        subscriptionStartDate: new Date().toLocaleDateString(),
        manageSubscriptionLink: `${process.env.STUDIO_URL}/organization`,
        username: user.name,
        organizationName: organization.name,
        planName: getPlanName(updatedPlan),
        billingLink: `${process.env.STUDIO_URL}/organization`,
      });
    }
    if (status === 'canceled' && statusChanged) {
      // On the pinned Stripe API version current_period_end lives on the
      // subscription item, not the subscription itself.
      const currentPeriodEnd = subscription.items.data[0]?.current_period_end;
      await emailService.sendEmail({
        type: 'subscriptionPaymentCancellation',
        to: user.email,
        email: user.email,
        cancellationDate: currentPeriodEnd
          ? new Date(currentPeriodEnd * 1000).toLocaleDateString()
          : new Date().toLocaleDateString(),
        reactivateLink: `${process.env.STUDIO_URL}/pricing`,
        username: user.name,
        organizationName: organization.name,
        planName: getPlanName(updatedPlan),
        billingLink: `${process.env.STUDIO_URL}/organization`,
      });
    }
  };

  // Handles invoice-related events (payment success or failure)
  const handleInvoiceEvent = async (
    invoice: Stripe.Invoice,
    status: 'active' | 'incomplete'
  ) => {
    // On the pinned Stripe API version (2026-09-30.endive) the subscription is
    // no longer a top-level field on the invoice; it lives under
    // invoice.parent.subscription_details.subscription.
    const subscriptionRef = invoice.parent?.subscription_details?.subscription;
    const subscriptionId =
      typeof subscriptionRef === 'string'
        ? subscriptionRef
        : subscriptionRef?.id;

    if (!subscriptionId) {
      logger.warn('Subscription ID is undefined in invoice.');
      return;
    }

    const customerId = invoice.customer as string;

    // 1. Extract metadata first to guarantee we have the correct organizationId
    const { locale, userId, organizationId } =
      await extractMetadata(customerId);

    if (locale && req.intlayer) {
      req.intlayer.locale = locale;
    }

    const organization = await getOrganizationById(organizationId);

    if (!organization) {
      throw new GenericError('ORGANIZATION_NOT_FOUND');
    }

    // A failed checkout must neither touch the current plan nor cancel it
    if (!isRelevantForPlan(organization.plan, subscriptionId, status)) {
      logger.info(
        `Ignored ${status} invoice of subscription ${subscriptionId}: not the plan of organization ${organizationId}`
      );
      return;
    }

    // 2. Prevent duplicate subscriptions by canceling the OLD subscription, not the new one
    if (
      status === 'active' &&
      organization.plan?.subscriptionId &&
      organization.plan.subscriptionId !== subscriptionId
    ) {
      try {
        await stripe.subscriptions.cancel(organization.plan.subscriptionId);
      } catch (err) {
        // Suppress errors if the old subscription is already canceled
        logger.info(
          `Old subscription ${organization.plan.subscriptionId} could not be canceled or is already canceled. ${err}`
        );
      }
    }

    // 3. Update the database to reflect the new subscription status
    await changeSubscriptionStatus(
      subscriptionId,
      status,
      userId,
      organizationId
    );

    // 4. Count the use of the promo code, on the first payment only
    const promoCodeId =
      invoice.parent?.subscription_details?.metadata?.promoCodeId;

    if (
      status === 'active' &&
      promoCodeId &&
      invoice.billing_reason === 'subscription_create'
    ) {
      await recordRedemption(promoCodeId, subscriptionId);
    }

    // 5. Pay the commission of the affiliate who referred the organization
    if (status === 'active' && invoice.id) {
      await handleReferredPayment(organization.name, {
        organizationId,
        paymentId: invoice.id,
        subscriptionId,
        isFirstPayment: invoice.billing_reason === 'subscription_create',
        amount: invoice.amount_paid ?? 0,
        currency: invoice.currency ?? 'usd',
      });
    }
  };

  // Handles charge-related events (one-time payments)
  const handleChargeEvent = async (charge: Stripe.Charge) => {
    const { customer, metadata, status, paid } = charge;

    if (!paid || status !== 'succeeded') {
      return;
    }

    const { organizationId, userId, priceId, purchaseType, promoCodeId } =
      metadata || {};

    if (purchaseType === 'lifetime' && organizationId && userId && priceId) {
      const customerId = customer as string;
      const { locale } = await extractMetadata(customerId);

      // Set localization in request locals if available
      if (locale && req.intlayer) {
        req.intlayer.locale = locale;
      }

      const organization = await getOrganizationById(organizationId);

      if (!organization) {
        throw new GenericError('ORGANIZATION_NOT_FOUND');
      }

      const user = await getUserById(userId);

      if (!user) {
        throw new GenericError('USER_NOT_FOUND');
      }

      // charge.succeeded and charge.updated both fire for the same charge;
      // skip re-sending confirmation emails once this charge is recorded.
      const alreadyProcessed =
        organization.plan?.subscriptionId === charge.id &&
        organization.plan?.status === 'active';

      const updatedPlan = await addOrUpdateSubscription(
        charge.id,
        priceId,
        customerId,
        userId,
        organization,
        'active'
      );

      const studioUrl = process.env.STUDIO_URL;

      if (!alreadyProcessed) {
        await emailService.sendEmail({
          type: 'subscriptionPaymentSuccess',
          to: user.email,
          email: user.email,
          subscriptionStartDate: new Date().toLocaleDateString(),
          manageSubscriptionLink: `${studioUrl}/organization`,
          username: user.name,
          organizationName: organization.name,
          planName: getPlanName(updatedPlan),
          billingLink: `${studioUrl}/organization`,
          locale,
        });
        await emailService.sendEmail({
          type: 'subscriptionPaymentSuccess',
          to: 'contact@intlayer.org',
          email: user.email,
          subscriptionStartDate: new Date().toLocaleDateString(),
          manageSubscriptionLink: `${studioUrl}/organization`,
          username: user.name,
          organizationName: organization.name,
          planName: getPlanName(updatedPlan),
          billingLink: `${studioUrl}/organization`,
          locale,
        });
      }

      // Matches the payment intent stored when the checkout started
      const paymentId = (charge.payment_intent as string | null) ?? charge.id;

      if (promoCodeId) await recordRedemption(promoCodeId, paymentId);

      await handleReferredPayment(organization.name, {
        organizationId,
        paymentId,
        subscriptionId: paymentId,
        isFirstPayment: true,
        amount: charge.amount,
        currency: charge.currency,
      });
    }
  };

  try {
    // Log the event type for debugging and monitoring
    logger.info(`Triggered event type ${event.type}`);

    // Handle specific event types
    switch (event.type) {
      case 'customer.subscription.created': {
        // Process a new subscription creation event
        await handleSubscriptionEvent(event.data.object as Stripe.Subscription);
        break;
      }
      case 'customer.subscription.updated': {
        // Process a subscription update event
        await handleSubscriptionEvent(event.data.object as Stripe.Subscription);
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data
          .object as unknown as Stripe.Subscription;
        const customerId = subscription.customer as string;
        const { locale, organizationId } = await extractMetadata(customerId);

        // Set localization in request locals if available
        if (locale && req.intlayer) {
          req.intlayer.locale = locale;
        }

        // Only downgrade when the deleted subscription is the current plan:
        // abandoned checkouts and replaced plans are deleted too.
        const organization = await getOrganizationById(organizationId);

        if (organization?.plan?.subscriptionId !== subscription.id) {
          logger.info(
            `Ignored deletion of subscription ${subscription.id}: not the plan of organization ${organizationId}`
          );
          break;
        }

        await cancelSubscription(subscription.id, organizationId);
        break;
      }
      case 'invoice.payment_succeeded': {
        await handleInvoiceEvent(event.data.object as Stripe.Invoice, 'active');
        break;
      }
      case 'invoice_payment.paid': {
        // The invoice_payment.paid object is InvoicePayment, not Invoice.
        // Fetch the full invoice to reuse the same handler.
        const invoicePayment = event.data.object as any;
        const invoiceId =
          typeof invoicePayment.invoice === 'string'
            ? invoicePayment.invoice
            : invoicePayment.invoice?.id;
        if (invoiceId) {
          const fullInvoice = await stripe.invoices.retrieve(invoiceId);
          await handleInvoiceEvent(fullInvoice as Stripe.Invoice, 'active');
        }
        break;
      }
      case 'invoice.payment_failed': {
        // Handle failed invoice payment
        await handleInvoiceEvent(
          event.data.object as Stripe.Invoice,
          'incomplete'
        );
        break;
      }
      case 'charge.succeeded':
      case 'charge.updated': {
        // Handle charge events (e.g. one-time payments)
        await handleChargeEvent(event.data.object as Stripe.Charge);
        break;
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        await handleRefundedPayment(charge.payment_intent, {
          refundedAmount: charge.amount_refunded,
        });
        break;
      }
      case 'charge.dispute.closed': {
        // The commission is kept while the dispute is open, or once it is won
        const dispute = event.data.object as Stripe.Dispute;
        if (dispute.status === 'lost') {
          await handleRefundedPayment(dispute.payment_intent, {
            disputedAmount: dispute.amount,
          });
        }
        break;
      }
      case 'account.updated': {
        const account = event.data.object as Stripe.Account;
        if (
          account.charges_enabled &&
          account.details_submitted &&
          account.id
        ) {
          const affiliate = await markAffiliateActive(account.id, {
            chargesEnabled: account.charges_enabled,
            payoutsEnabled: account.payouts_enabled ?? false,
          });

          if (affiliate) {
            // Commissions earned during the onboarding
            await payOutstandingCommissions(affiliate);

            const user = await getUserById(String(affiliate.userId));
            if (user) {
              const studioUrl =
                process.env.STUDIO_URL ?? 'https://studio.intlayer.org';
              const referralLink = `${studioUrl}/pricing?ref=${affiliate.referralCode}`;
              await emailService.sendEmail({
                type: 'affiliateActivated',
                to: user.email,
                dashboardLink: `${studioUrl}/affiliation`,
                commissionRate: affiliate.commissionRate,
                referralLink,
              });
            }
          }
        }
        break;
      }
      default:
        // Log unhandled event types for visibility
        logger.info(`Unhandled event type ${event.type}`);
    }

    // Respond to Stripe to confirm the event was processed successfully
    reply.send();
  } catch (error) {
    // Log errors for debugging and respond with a 500 status code
    logger.error(
      `Error handling event ${event?.type ?? 'unknown'}: ${(error as Error).message}`
    );
    reply.status(500).send('Server Error');
  }
};
