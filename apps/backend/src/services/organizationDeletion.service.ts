import { logger } from '@logger';
import { AICreditUsageModel } from '@schemas/aiCreditUsage.schema';
import { CliSessionTokenModel } from '@schemas/cliSessionToken.schema';
import { DatabaseStorageUsageModel } from '@schemas/databaseAccess.schema';
import { DiscussionModel } from '@schemas/discussion.schema';
import { OrganizationModel } from '@schemas/organization.schema';
import { ProjectModel } from '@schemas/project.schema';
import { SessionModel } from '@schemas/session.schema';
import { TagModel } from '@schemas/tag.schema';
import { UserModel } from '@schemas/user.schema';
import { archiveOrganization } from '@services/organizationArchive.service';
import { deleteProjectsAndData } from '@services/projectDeletion.service';
import { Types } from 'mongoose';
import Stripe from 'stripe';
import type { Organization } from '@/types/organization.types';

/** Subscription statuses Stripe can still bill. */
const BILLABLE_SUBSCRIPTION_STATUSES = new Set([
  'active',
  'trialing',
  'past_due',
  'unpaid',
  'incomplete',
  'paused',
]);

/** Logs a failed best-effort cleanup step without aborting the deletion. */
const logCleanupFailure =
  (step: string) =>
  (error: unknown): void => {
    logger.error(
      `Organization deletion: ${step} failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  };

/** Whether Stripe can still bill the subscription of an organization. */
export const hasBillableSubscription = ({
  plan,
}: Pick<Organization, 'plan'>): boolean =>
  Boolean(
    plan?.subscriptionId &&
    plan.status &&
    BILLABLE_SUBSCRIPTION_STATUSES.has(plan.status)
  );

/** Cancels the organization subscription so Stripe stops billing it. */
const cancelOrganizationSubscription = async (
  organization: Pick<Organization, 'plan'>
): Promise<void> => {
  const subscriptionId = organization.plan?.subscriptionId;

  if (!subscriptionId || !process.env.STRIPE_SECRET_KEY) return;
  if (!hasBillableSubscription(organization)) return;

  await new Stripe(process.env.STRIPE_SECRET_KEY).subscriptions
    .cancel(subscriptionId)
    .catch(logCleanupFailure('Stripe subscription cancellation'));
};

/**
 * Deletes what is attached to an organization and not to its projects: tags,
 * discussions, AI credit logs, storage usage and CLI tokens. Users are kept:
 * the sessions and users pointing at the organization are cleared.
 *
 * @param organizationId - The organization deleted, its projects already gone.
 */
export const deleteOrganizationData = async (
  organizationId: string | Types.ObjectId
): Promise<void> => {
  const filter = { organizationId: new Types.ObjectId(String(organizationId)) };

  await Promise.all([
    TagModel.deleteMany(filter),
    DiscussionModel.deleteMany(filter),
    AICreditUsageModel.deleteMany(filter),
    DatabaseStorageUsageModel.deleteMany(filter),
    CliSessionTokenModel.deleteMany({ organizationId: String(organizationId) }),
  ]);

  await SessionModel.updateMany(
    { activeOrganizationId: filter.organizationId },
    {
      $set: {
        activeOrganizationId: null,
        activeProjectId: null,
        activeEnvironmentId: null,
      },
    }
  );
  await UserModel.updateMany(
    { lastActiveOrganizationId: String(organizationId) },
    { $set: { lastActiveOrganizationId: null, lastActiveProjectId: null } }
  );
};

/**
 * Archives an organization to the `archives/` folder of the bucket (see
 * `archiveOrganization`), then permanently deletes it with its projects (see
 * `deleteProjectsAndData`) and its own data. Cancels its Stripe subscription.
 *
 * @param organization - The organization to delete.
 * @returns The archive folder in the bucket.
 * @throws GenericError `ORGANIZATION_ARCHIVE_FAILED` before deleting anything
 *   when the archive cannot be written.
 */
export const deleteOrganizationAndData = async (
  organization: Pick<Organization, 'id' | 'plan'>
): Promise<string> => {
  const organizationId = new Types.ObjectId(String(organization.id));

  // Throws, and so aborts the deletion, when the archive cannot be written.
  const archivePrefix = await archiveOrganization(organizationId);

  const projects = await ProjectModel.find(
    { organizationId },
    { _id: 1 }
  ).lean();
  const projectIds = projects.map(
    (project) => new Types.ObjectId(String(project._id))
  );

  await cancelOrganizationSubscription(organization);
  await deleteProjectsAndData(projectIds);
  await OrganizationModel.deleteOne({ _id: organizationId });
  await deleteOrganizationData(organizationId);

  logger.info(
    `Organization ${String(organizationId)} deleted with ${projectIds.length} project(s): ${projectIds.join(', ')}. Archive: ${archivePrefix}`
  );

  return archivePrefix;
};
