import { getBitbucketPipelines } from './bitbucketPipelines';
import type { CIPipelineFile, CIPipelineOptions } from './ciScripts';
import { getCodebergWorkflows, getGithubWorkflows } from './githubActions';
import { getGitlabPipelines } from './gitlabCI';
import type { PackageManager } from './packageManager';

/** Git providers a `fill` / `test` pipeline can be scaffolded for. */
export const CI_PROVIDERS = [
  'github',
  'gitlab',
  'bitbucket',
  'codeberg',
] as const;

export type CIProvider = (typeof CI_PROVIDERS)[number];

/** Whether a pipeline can be scaffolded for the git provider. */
export const isCIProvider = (provider: string): provider is CIProvider =>
  (CI_PROVIDERS as readonly string[]).includes(provider);

/** Name of the CI service of each provider, as displayed in the logs. */
export const CI_PROVIDER_LABELS: Record<CIProvider, string> = {
  github: 'GitHub Actions',
  gitlab: 'GitLab CI',
  bitbucket: 'Bitbucket Pipelines',
  codeberg: 'Forgejo Actions',
};

const PIPELINE_GENERATORS: Record<
  CIProvider,
  (
    packageManager: PackageManager,
    options?: CIPipelineOptions
  ) => CIPipelineFile[]
> = {
  github: getGithubWorkflows,
  gitlab: getGitlabPipelines,
  bitbucket: getBitbucketPipelines,
  codeberg: getCodebergWorkflows,
};

/**
 * Returns the CI files running `intlayer fill` and `intlayer test` on every
 * pull / merge request of the given provider.
 *
 * @param provider - Git provider hosting the repository.
 * @param packageManager - Package manager of the repository.
 * @param options - See {@link CIPipelineOptions}.
 */
export const getCIPipelines = (
  provider: CIProvider,
  packageManager: PackageManager,
  options?: CIPipelineOptions
): CIPipelineFile[] => PIPELINE_GENERATORS[provider](packageManager, options);
