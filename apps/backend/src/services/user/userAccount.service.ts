import { logger } from '@logger';
import {
  type AdminAction,
  AdminActionModel,
} from '@schemas/adminAction.schema';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { OrganizationModel } from '@schemas/organization.schema';
import { ProjectModel } from '@schemas/project.schema';
import {
  deleteOrganizationAndData,
  hasBillableSubscription,
} from '@services/organizationDeletion.service';
import { deleteUser, getUserById } from '@services/user.service';
import { getUserActivity } from '@services/user/userActivity.service';
import { revokeUserSessions } from '@services/user/userCredentials.service';
import { isDemoUserEmail } from '@utils/auth/isDemoUser';
import { GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type { OrganizationDocument } from '@/types/organization.types';
import type { User, UserDocument } from '@/types/user.types';

/** Why an account cannot be deleted by {@link deleteUserAccount}. */
type AccountProtection = 'self' | 'admin' | 'demo' | 'subscription';

/** Workspace of a user, and what its deletion removes. */
type UserWorkspace = {
  id: string;
  name: string;
  memberCount: number;
  /** Nobody else uses it: deleted with the account. */
  isDeletedWithAccount: boolean;
  /** Shared workspace left without any admin by the deletion. */
  isLeftWithoutAdmin: boolean;
  projectNames: string[];
  dictionaryCount: number;
};

export type UserDeletionImpact = {
  protections: AccountProtection[];
  activeSessionCount: number;
  lastActiveAt: Date | null;
  workspaces: UserWorkspace[];
};

/** Admin acting on an account, and why. */
export type AdminActionContext = {
  admin: Pick<User, 'id' | 'email'>;
  /** Email of the target, typed again to confirm it. */
  confirmedEmail: string;
  reason: string;
};

const getMemberIds = ({
  membersIds = [],
  adminsIds = [],
}: Pick<OrganizationDocument, 'membersIds' | 'adminsIds'>): Set<string> =>
  new Set([...membersIds, ...adminsIds].map(String));

const findUserOrganizations = (
  userId: string | Types.ObjectId
): Promise<OrganizationDocument[]> =>
  OrganizationModel.find({
    $or: [{ membersIds: userId }, { adminsIds: userId }],
  });

const getAccountProtections = (
  user: Pick<User, 'id' | 'email' | 'role'>,
  adminId: string | Types.ObjectId,
  deletedOrganizations: OrganizationDocument[]
): AccountProtection[] => {
  const protections: Record<AccountProtection, boolean> = {
    self: String(user.id) === String(adminId),
    admin: user.role === 'admin',
    demo:
      isDemoUserEmail(user.email) ||
      user.email === process.env.DEMO_ADMIN_EMAIL,
    subscription: deletedOrganizations.some(hasBillableSubscription),
  };

  return (Object.keys(protections) as AccountProtection[]).filter(
    (protection) => protections[protection]
  );
};

const getExistingUser = async (userId: string): Promise<UserDocument> => {
  const user = await getUserById(userId);

  if (!user) throw new GenericError('USER_NOT_FOUND', { userId });

  return user;
};

const assertEmailConfirmed = (
  user: Pick<User, 'email'>,
  confirmedEmail: string
): void => {
  if (user.email.toLowerCase() !== confirmedEmail.trim().toLowerCase()) {
    throw new GenericError('USER_ACCOUNT_CONFIRMATION_MISMATCH');
  }
};

/**
 * Runs an admin action once it is recorded, then records how it ended. An
 * action that cannot be recorded does not run.
 */
const runRecordedAction = async <Result>(
  record: Omit<AdminAction, 'status' | 'errorMessage'>,
  execute: () => Promise<Result>
): Promise<Result> => {
  const { _id } = await AdminActionModel.create(record);
  const { action, adminEmail, targetEmail, reason } = record;

  logger.info(`Admin action started: ${action}`, {
    adminActionId: String(_id),
    adminEmail,
    targetEmail,
    reason,
  });

  try {
    const result = await execute();
    await AdminActionModel.updateOne(
      { _id },
      { $set: { status: 'completed' } }
    );

    return result;
  } catch (error) {
    await AdminActionModel.updateOne(
      { _id },
      {
        $set: {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      }
    ).catch((updateError: unknown) =>
      logger.error('Could not record a failed admin action', { updateError })
    );
    throw error;
  }
};

/**
 * What the deletion of an account removes, to show before confirming it.
 *
 * @param userId - Id of the user.
 * @param adminId - Id of the admin asking.
 */
export const getUserDeletionImpact = async (
  userId: string,
  adminId: string | Types.ObjectId
): Promise<{ user: UserDocument; impact: UserDeletionImpact }> => {
  const user = await getExistingUser(userId);
  const [organizations, activity] = await Promise.all([
    findUserOrganizations(userId),
    getUserActivity(userId),
  ]);

  const workspaces = await Promise.all(
    organizations.map(async (organization): Promise<UserWorkspace> => {
      const projects = await ProjectModel.find(
        { organizationId: organization.id },
        { name: 1 }
      ).lean<{ _id: Types.ObjectId; name: string }[]>();
      const memberCount = getMemberIds(organization).size;
      const isDeletedWithAccount = memberCount === 1;
      const hasOtherAdmin = organization.adminsIds.some(
        (organizationAdminId) => String(organizationAdminId) !== userId
      );

      return {
        id: String(organization.id),
        name: organization.name,
        memberCount,
        isDeletedWithAccount,
        isLeftWithoutAdmin: !isDeletedWithAccount && !hasOtherAdmin,
        projectNames: projects.map(({ name }) => name),
        dictionaryCount: await DictionaryModel.countDocuments({
          projectIds: { $in: projects.map(({ _id }) => _id) },
        }),
      };
    })
  );

  return {
    user,
    impact: {
      protections: getAccountProtections(
        user,
        adminId,
        organizations.filter(
          (organization) => getMemberIds(organization).size === 1
        )
      ),
      activeSessionCount: activity.activeSessionCount,
      lastActiveAt: activity.lastActiveAt,
      workspaces,
    },
  };
};

/**
 * Closes every session of a user, on behalf of an admin.
 *
 * @param userId - Id of the user.
 * @param context - Admin, confirmation and reason.
 * @returns The number of sessions closed.
 */
export const revokeUserSessionsAsAdmin = async (
  userId: string,
  { admin, confirmedEmail, reason }: AdminActionContext
): Promise<number> => {
  const user = await getExistingUser(userId);

  assertEmailConfirmed(user, confirmedEmail);

  return await runRecordedAction(
    {
      action: 'revokeUserSessions',
      adminId: admin.id,
      adminEmail: admin.email,
      targetUserId: user.id,
      targetEmail: user.email,
      reason,
      organizationIds: [],
    },
    () => revokeUserSessions(userId)
  );
};

/**
 * Permanently deletes an account, its credentials and the workspaces nobody
 * else uses, which are archived first (see `deleteOrganizationAndData`).
 *
 * @param userId - Id of the user.
 * @param confirmedOrganizationIds - Exactly the workspaces to delete, as given
 *   by {@link getUserDeletionImpact}: refused when they changed since.
 * @param context - Admin, confirmation and reason.
 * @returns The ids of the deleted workspaces.
 */
export const deleteUserAccount = async (
  userId: string,
  confirmedOrganizationIds: string[],
  { admin, confirmedEmail, reason }: AdminActionContext
): Promise<string[]> => {
  const user = await getExistingUser(userId);

  assertEmailConfirmed(user, confirmedEmail);

  const organizations = (await findUserOrganizations(userId)).filter(
    (organization) => getMemberIds(organization).size === 1
  );
  const protections = getAccountProtections(user, admin.id, organizations);

  if (protections.length > 0) {
    throw new GenericError('USER_ACCOUNT_PROTECTED', { protections });
  }

  const organizationIds = organizations.map(({ id }) => String(id));
  const confirmedIds = new Set(confirmedOrganizationIds);

  if (
    confirmedIds.size !== organizationIds.length ||
    !organizationIds.every((organizationId) => confirmedIds.has(organizationId))
  ) {
    throw new GenericError('USER_ACCOUNT_CONFIRMATION_MISMATCH');
  }

  await runRecordedAction(
    {
      action: 'deleteUserAccount',
      adminId: admin.id,
      adminEmail: admin.email,
      targetUserId: user.id,
      targetEmail: user.email,
      reason,
      organizationIds: organizations.map(({ id }) => id),
    },
    async () => {
      // First: the user must not write to a workspace being deleted
      await revokeUserSessions(userId);

      for (const organization of organizations) {
        await deleteOrganizationAndData(organization);
      }

      await deleteUser(userId);
    }
  );

  return organizationIds;
};
