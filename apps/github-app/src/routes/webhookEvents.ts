import type { RepositoryReference } from '../github/installationAccess';
import { isIntlayerConfigPath } from '../setupPullRequest/resolveWorkflowContext';

type InstallationRepository = { full_name: string };

/** Fields read from the GitHub webhook payloads. */
export type WebhookPayload = {
  action?: string;
  /** Repositories of a new installation. */
  repositories?: InstallationRepository[];
  /** Repositories added to an installation. */
  repositories_added?: InstallationRepository[];
  /** Pushed branch or tag. */
  ref?: string;
  repository?: InstallationRepository & { default_branch: string };
  commits?: { added: string[] }[];
};

const toReference = ({
  full_name: fullName,
}: InstallationRepository): RepositoryReference => {
  const [owner = '', repository = ''] = fullName.split('/');

  return { owner, repository };
};

/**
 * Returns the repositories to propose the workflows to: the ones the app was
 * just installed on, and the ones whose default branch just received an
 * Intlayer configuration.
 */
export const getRepositoriesToSetUp = (
  event: string | undefined,
  payload: WebhookPayload
): RepositoryReference[] => {
  if (event === 'installation' && payload.action === 'created') {
    return (payload.repositories ?? []).map(toReference);
  }

  if (event === 'installation_repositories' && payload.action === 'added') {
    return (payload.repositories_added ?? []).map(toReference);
  }

  if (event === 'push' && payload.repository) {
    const { repository, ref, commits = [] } = payload;
    const isDefaultBranch = ref === `refs/heads/${repository.default_branch}`;
    const hasNewConfig = commits.some(({ added }) =>
      added.some(isIntlayerConfigPath)
    );

    if (isDefaultBranch && hasNewConfig) return [toReference(repository)];
  }

  return [];
};
