import { logger } from '@logger';
import {
  countOrganizations,
  createOrganization,
} from '@services/organization.service';
import { updateUserById } from '@services/user.service';
import { NAME_MAX_LENGTH } from '@utils/validation/validateOrganization';
import type { OrganizationDocument } from '@/types/organization.types';

const WORKSPACE_NAME_SUFFIX = "'s workspace";
const FALLBACK_OWNER_NAME = 'Admin';

/** Fields of a user that the default workspace creation reads. */
export type WorkspaceOwner = {
  id: string;
  email?: string | null;
  name?: string | null;
};

/**
 * Name of a user's default workspace, e.g. `Aymeric's workspace`: their first
 * name, else the email local part (as the sign-up form names users), cut to
 * the organization name length limit.
 */
export const getDefaultWorkspaceName = ({
  name,
  email,
}: Pick<WorkspaceOwner, 'name' | 'email'>): string => {
  const firstName = name?.trim().split(/\s+/)[0];
  const ownerName = firstName || email?.split('@')[0] || FALLBACK_OWNER_NAME;
  const maxOwnerNameLength = NAME_MAX_LENGTH - WORKSPACE_NAME_SUFFIX.length;

  return `${ownerName.slice(0, maxOwnerNameLength)}${WORKSPACE_NAME_SUFFIX}`;
};

/**
 * Creates the user's default workspace and makes it the organization their
 * next session opens.
 */
export const createDefaultWorkspace = async (
  owner: WorkspaceOwner
): Promise<OrganizationDocument> => {
  const workspace = await createOrganization(
    { name: getDefaultWorkspaceName(owner) },
    owner.id
  );

  await updateUserById(owner.id, {
    lastActiveOrganizationId: String(workspace.id),
  });

  return workspace;
};

/**
 * Gives a newly activated account its own workspace, so onboarding starts at
 * the project setup. Skipped when an invitation already made the user a member
 * of an organization. Never throws: the user can still create one by hand.
 *
 * @returns The created workspace, or `null` when none was created.
 */
export const ensureDefaultWorkspace = async (
  owner: WorkspaceOwner
): Promise<OrganizationDocument | null> => {
  try {
    const organizationCount = await countOrganizations({
      membersIds: owner.id,
    });

    if (organizationCount > 0) return null;

    const workspace = await createDefaultWorkspace(owner);

    logger.info('Default workspace created', {
      email: owner.email,
      organizationId: String(workspace.id),
    });

    return workspace;
  } catch (error) {
    logger.error('Could not create the default workspace', {
      email: owner.email,
      error,
    });

    return null;
  }
};
