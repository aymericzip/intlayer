import { hasPermission } from '@utils/permissions';
import type { Session, SessionAPI } from '@/types/session.types';
import { mapOrganizationToAPI } from './organization';
import { mapProjectToAPI } from './project';
import { mapUserToAPI } from './user';

/**
 * Whether a session may read the secrets of its own access keys: a
 * browser session of a member who can manage them (`project:write`, the right
 * that already creates and rotates keys). Bearer sessions (access keys, CLI
 * tokens), reviewers, members without `project:write` and the demo account get
 * masked secrets. The keys of other members are masked in every case.
 *
 * @param session - The formatted session, with its roles and permissions.
 */
export const canRevealAccessKeySecrets = (session: Session): boolean => {
  if (session.authType !== 'session' || session.isDemo || !session.project) {
    return false;
  }

  return hasPermission(
    session.roles ?? [],
    'project:write'
  )({
    ...session,
    targetProjectIds: [String(session.project.id)],
  });
};

export const mapSessionToAPI = (session: Session): SessionAPI => ({
  ...(session as any),
  id: session.id ? String(session.id) : undefined,
  user: mapUserToAPI(session.user),
  organization: mapOrganizationToAPI(session.organization),
  project: mapProjectToAPI(session.project, {
    revealAccessKeySecretsOf:
      session.user && canRevealAccessKeySecrets(session)
        ? String(session.user.id)
        : undefined,
  }),
  environment: session.environment ?? null,
});
