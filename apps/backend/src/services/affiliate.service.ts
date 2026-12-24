import { randomUUID } from 'node:crypto';
import {
  AffiliateModel,
  AffiliateReferralModel,
} from '@schemas/affiliate.schema';
import { AffiliateInvitationModel } from '@schemas/affiliateInvitation.schema';
import { getOrganizationById } from '@services/organization.service';
import {
  getDueCommission,
  getReferralPayments,
} from '@utils/affiliatePayments';
import { GenericError } from '@utils/errors';
import Stripe from 'stripe';
import type {
  Affiliate,
  AffiliateDocument,
  AffiliateReferralDocument,
  AffiliateStats,
  CommissionType,
} from '@/types/affiliate.types';
import type { AffiliateInvitationDocument } from '@/types/affiliateInvitation.types';
import type { Organization } from '@/types/organization.types';
import type { User } from '@/types/user.types';

const generateReferralCode = (): string =>
  Math.random().toString(36).substring(2, 8).toUpperCase();

const ensureUniqueCode = async (): Promise<string> => {
  let code = generateReferralCode();
  let attempts = 0;
  while (await AffiliateModel.exists({ referralCode: code })) {
    code = generateReferralCode();
    if (++attempts > 10)
      throw new GenericError('AFFILIATE_CODE_GENERATION_FAILED');
  }
  return code;
};

export const createAffiliate = async (
  userId: User['id'],
  options: {
    commissionRate?: number;
    commissionType?: CommissionType;
    country?: string;
    stripeAccountType?: 'express' | 'standard';
    email?: string;
  } = {}
): Promise<AffiliateDocument> => {
  // A user has a single affiliate account
  if (await getAffiliateByUserId(userId)) {
    throw new GenericError('AFFILIATE_ALREADY_EXISTS');
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const accountType = options.stripeAccountType ?? 'express';

  const account =
    accountType === 'standard'
      ? await stripe.accounts.create({
          type: 'standard',
          ...(options.email ? { email: options.email } : {}),
        })
      : await stripe.accounts.create({
          controller: {
            stripe_dashboard: { type: 'none' },
            fees: { payer: 'application' },
            losses: { payments: 'stripe' },
            requirement_collection: 'stripe',
          },
          country: options.country ?? 'US',
          business_type: 'individual',
          business_profile: {
            product_description: 'Intlayer Affiliate Program',
          },
          capabilities: {
            card_payments: { requested: true },
            transfers: { requested: true },
          },
          settings: {
            payouts: { schedule: { interval: 'monthly', monthly_anchor: 1 } },
          },
        });

  const referralCode = await ensureUniqueCode();

  const affiliate = await AffiliateModel.create({
    userId,
    stripeAccountId: account.id,
    stripeAccountType: accountType,
    referralCode,
    status: 'onboarding',
    commissionRate: options.commissionRate ?? 20,
    commissionType: options.commissionType ?? 'one_time',
  });

  return affiliate;
};

export const getAffiliateByUserId = async (
  userId: User['id'] | string
): Promise<AffiliateDocument | null> =>
  AffiliateModel.findOne({ userId: String(userId) });

export const getAffiliateById = async (
  affiliateId: Affiliate['id'] | string
): Promise<AffiliateDocument | null> =>
  AffiliateModel.findById(String(affiliateId));

export const getAffiliateByCode = async (
  referralCode: string
): Promise<AffiliateDocument | null> =>
  AffiliateModel.findOne({ referralCode: referralCode.toUpperCase() });

export const findAffiliates = async (
  query: Record<string, unknown> = {},
  skip = 0,
  limit = 20
): Promise<AffiliateDocument[]> =>
  AffiliateModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

export const countAffiliates = async (
  query: Record<string, unknown> = {}
): Promise<number> => AffiliateModel.countDocuments(query);

export const createAccountSession = async (
  stripeAccountId: string
): Promise<string> => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  const accountSession = await stripe.accountSessions.create({
    account: stripeAccountId,
    components: {
      account_onboarding: { enabled: true },
    },
  });

  return accountSession.client_secret;
};

export const createOnboardingLink = async (
  stripeAccountId: string,
  returnUrl: string,
  refreshUrl: string
): Promise<string> => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  const accountLink = await stripe.accountLinks.create({
    account: stripeAccountId,
    return_url: returnUrl,
    refresh_url: refreshUrl,
    type: 'account_onboarding',
  });

  await AffiliateModel.findOneAndUpdate(
    { stripeAccountId },
    { stripeOnboardingInitiated: true }
  );

  return accountLink.url;
};

/**
 * Activates an affiliate whose Stripe account is ready. A suspended affiliate
 * stays suspended: only the state of their Stripe account is saved.
 */
export const markAffiliateActive = async (
  stripeAccountId: string,
  capabilities: { chargesEnabled: boolean; payoutsEnabled: boolean }
): Promise<AffiliateDocument | null> => {
  const { chargesEnabled, payoutsEnabled } = capabilities;

  await AffiliateModel.updateOne(
    { stripeAccountId, status: 'suspended' },
    { chargesEnabled, payoutsEnabled }
  );

  return AffiliateModel.findOneAndUpdate(
    { stripeAccountId, status: { $nin: ['active', 'suspended'] } },
    {
      status: 'active',
      chargesEnabled,
      payoutsEnabled,
      activatedAt: new Date(),
    },
    { returnDocument: 'after' }
  );
};

/**
 * Suspends or restores an affiliate. One who never completed the Stripe
 * onboarding goes back to it instead of becoming active.
 */
export const setAffiliateStatus = async (
  affiliateId: string,
  { status }: { status?: 'active' | 'suspended' }
): Promise<AffiliateDocument | null> => {
  const affiliate = await getAffiliateById(affiliateId);
  if (!affiliate || !status) return affiliate;

  const isStripeReady = Boolean(
    affiliate.chargesEnabled || affiliate.activatedAt
  );

  return AffiliateModel.findByIdAndUpdate(
    affiliateId,
    { status: status === 'active' && !isStripeReady ? 'onboarding' : status },
    { returnDocument: 'after' }
  );
};

/**
 * Attributes an organization to an affiliate. An organization has a single
 * referral: the last code used replaces the previous one until the first
 * payment, then the referral is final.
 */
export const trackReferral = async (
  referralCode: string,
  organizationId: Organization['id'] | string,
  subscriptionId?: string,
  commissionAmount?: number,
  commissionCurrency?: string
): Promise<AffiliateReferralDocument | null> => {
  const affiliate = await getAffiliateByCode(referralCode);
  if (!affiliate || affiliate.status === 'suspended') return null;

  // Prevent self-referral: an affiliate must not earn commission on a purchase
  // made by an organization they belong to (creator, admin or member).
  const referredOrganization = await getOrganizationById(
    String(organizationId)
  );
  if (referredOrganization) {
    const affiliateUserId = String(affiliate.userId);
    const organizationUserIds = [
      String(referredOrganization.creatorId),
      ...referredOrganization.adminsIds.map(String),
      ...referredOrganization.membersIds.map(String),
    ];
    if (organizationUserIds.includes(affiliateUserId)) {
      return null;
    }
  }

  const referredOrganizationId = String(organizationId);

  const convertedReferral = await AffiliateReferralModel.findOne({
    referredOrganizationId,
    conversionStatus: 'converted',
  });
  if (convertedReferral) return convertedReferral;

  return AffiliateReferralModel.findOneAndUpdate(
    { referredOrganizationId, conversionStatus: 'pending' },
    {
      $set: {
        affiliateId: affiliate.id,
        ...(subscriptionId && { subscriptionId }),
        ...(commissionAmount !== undefined && {
          commissionAmount,
          commissionCurrency,
        }),
      },
      // Amount of an abandoned one-time purchase
      ...(commissionAmount === undefined && {
        $unset: { commissionAmount: '', commissionCurrency: '' },
      }),
    },
    { upsert: true, sort: { updatedAt: -1 }, returnDocument: 'after' }
  );
};

export const getAffiliateStats = async (
  userId: User['id'] | string
): Promise<AffiliateStats | null> => {
  const affiliate = await getAffiliateByUserId(userId);
  if (!affiliate) return null;

  const referrals = await AffiliateReferralModel.find({
    affiliateId: affiliate.id,
  });

  const converted = referrals.filter(
    (referral) => referral.conversionStatus === 'converted'
  );
  const pending = referrals.filter(
    (referral) => referral.conversionStatus === 'pending'
  );
  const totalEarned = converted
    .flatMap((referral) =>
      getReferralPayments(referral, affiliate.commissionRate)
    )
    .reduce((sum, payment) => sum + getDueCommission(payment), 0);
  // Before the payment, referral.commissionAmount holds the gross amount; the
  // affiliate earns commissionRate% of it.
  const commissionShare = affiliate.commissionRate / 100;
  const pendingAmount = Math.round(
    pending.reduce(
      (sum, referral) => sum + (referral.commissionAmount ?? 0),
      0
    ) * commissionShare
  );

  const studioUrl = process.env.STUDIO_URL;
  const referralLink = `${studioUrl}/pricing?ref=${affiliate.referralCode}`;

  return {
    affiliate: affiliate.toJSON() as any,
    totalReferrals: referrals.length,
    convertedReferrals: converted.length,
    pendingReferrals: pending.length,
    totalCommissionEarned: totalEarned,
    pendingCommission: pendingAmount,
    referralLink,
  };
};

// ─── Invitation flow ──────────────────────────────────────────────────────────

const INVITATION_TTL_DAYS = 7;

export const createAffiliateInvitation = async (
  email: string,
  invitedBy: User['id'],
  options: {
    commissionRate?: number;
    commissionType?: CommissionType;
    country?: string;
  } = {}
): Promise<AffiliateInvitationDocument> => {
  const token = randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + INVITATION_TTL_DAYS);

  // Replace any existing pending invitation for this email
  await AffiliateInvitationModel.deleteMany({ email, status: 'pending' });

  return AffiliateInvitationModel.create({
    email,
    token,
    status: 'pending',
    invitedBy,
    commissionRate: options.commissionRate ?? 20,
    commissionType: options.commissionType ?? 'one_time',
    country: options.country,
    expiresAt,
  });
};

export const findAffiliateInvitations = async (
  query: Record<string, unknown> = {},
  skip = 0,
  limit = 20
): Promise<AffiliateInvitationDocument[]> =>
  AffiliateInvitationModel.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

export const countAffiliateInvitations = async (
  query: Record<string, unknown> = {}
): Promise<number> => AffiliateInvitationModel.countDocuments(query);

export const getAffiliateInvitationByToken = async (
  token: string
): Promise<AffiliateInvitationDocument | null> => {
  const invitation = await AffiliateInvitationModel.findOne({ token });
  if (!invitation) return null;

  if (invitation.status === 'pending' && invitation.expiresAt < new Date()) {
    invitation.status = 'expired';
    await invitation.save();
  }

  return invitation;
};

export const acceptAffiliateInvitation = async (
  token: string,
  userId: User['id'],
  options: {
    country?: string;
    stripeAccountType?: 'express' | 'standard';
    email?: string;
  } = {}
): Promise<AffiliateDocument> => {
  const invitation = await getAffiliateInvitationByToken(token);

  if (!invitation) throw new GenericError('AFFILIATE_INVITATION_NOT_FOUND');
  if (invitation.status !== 'pending')
    throw new GenericError('AFFILIATE_INVITATION_ALREADY_USED');

  // Ensure the accepting user is the invited recipient — the token alone must
  // not let a different account claim the invitation.
  if (
    options.email &&
    invitation.email.toLowerCase() !== options.email.toLowerCase()
  ) {
    throw new GenericError('AFFILIATE_INVITATION_EMAIL_MISMATCH');
  }

  // Claimed before the Stripe account is created: a double click must not
  // create two of them
  const claimedInvitation = await AffiliateInvitationModel.findOneAndUpdate(
    { token, status: 'pending' },
    { status: 'accepted' }
  );
  if (!claimedInvitation) {
    throw new GenericError('AFFILIATE_INVITATION_ALREADY_USED');
  }

  try {
    return await createAffiliate(userId, {
      commissionRate: invitation.commissionRate,
      commissionType: invitation.commissionType,
      country: options.country ?? invitation.country,
      stripeAccountType: options.stripeAccountType ?? 'express',
      email: options.email,
    });
  } catch (error) {
    await AffiliateInvitationModel.updateOne({ token }, { status: 'pending' });
    throw error;
  }
};
