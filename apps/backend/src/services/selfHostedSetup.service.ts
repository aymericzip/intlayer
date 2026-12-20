import { logger } from '@logger';
import { createOrganization } from '@services/organization.service';
import { countUsers, updateUserById } from '@services/user.service';
import { isSelfHosted } from '@utils/isSelfHosted';
import { NAME_MAX_LENGTH } from '@utils/validation/validateOrganization';

const WORKSPACE_NAME_SUFFIX = "'s workspace";
const FALLBACK_OWNER_NAME = 'Admin';

/** Fields of a freshly inserted user that the first-run bootstrap reads. */
export type FirstUser = {
  id: string;
  email?: string | null;
  name?: string | null;
};

/**
 * Name of the workspace created for the first administrator, e.g.
 * `admin's workspace`. Falls back to the email local part, as the setup form
 * does, and fits the organization name length limit.
 */
export const getDefaultWorkspaceName = ({
  name,
  email,
}: Pick<FirstUser, 'name' | 'email'>): string => {
  const ownerName = name?.trim() || email?.split('@')[0] || FALLBACK_OWNER_NAME;
  const maxOwnerNameLength = NAME_MAX_LENGTH - WORKSPACE_NAME_SUFFIX.length;

  return `${ownerName.slice(0, maxOwnerNameLength)}${WORKSPACE_NAME_SUFFIX}`;
};

/**
 * Self-hosted first-run bootstrap, run right after a user is inserted. The
 * first user of an empty instance becomes super admin, so a fresh deployment
 * always has an administrator, and gets a workspace that their next session
 * opens, as the cloud onboarding does.
 *
 * @returns Whether the user was bootstrapped.
 */
export const bootstrapFirstSelfHostedUser = async (
  user: FirstUser
): Promise<boolean> => {
  if (!isSelfHosted()) return false;

  // The user is already inserted: the first one makes the count 1
  const userCount = await countUsers({});
  if (userCount !== 1) return false;

  // better-auth writes through the raw MongoDB adapter, which skips the
  // Mongoose `role` default, so the role is set explicitly
  await updateUserById(user.id, { role: 'admin' });
  logger.info('First user promoted to super admin', { email: user.email });

  // The workspace is a convenience: the admin can still create one by hand
  try {
    const workspace = await createOrganization(
      { name: getDefaultWorkspaceName(user) },
      user.id
    );

    await updateUserById(user.id, {
      lastActiveOrganizationId: String(workspace.id),
    });
    logger.info('First user workspace created', {
      email: user.email,
      organizationId: String(workspace.id),
    });
  } catch (error) {
    logger.error('Could not create the first user workspace', {
      email: user.email,
      error,
    });
  }

  return true;
};
