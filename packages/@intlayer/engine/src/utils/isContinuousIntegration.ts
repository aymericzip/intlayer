/** Variables set by the usual CI providers. */
export const CI_ENVIRONMENT_VARIABLES = [
  'CI',
  'CONTINUOUS_INTEGRATION',
  'BUILD_NUMBER',
  'GITHUB_ACTIONS',
  'GITLAB_CI',
  'VERCEL',
  'NETLIFY',
] as const;

/**
 * Whether the process runs on a CI or a hosting build, where the sources must
 * never be rewritten. `CI=false` (or `0`) opts out.
 */
export const isContinuousIntegration = (
  environment: NodeJS.ProcessEnv = process.env
): boolean =>
  CI_ENVIRONMENT_VARIABLES.some((variableName) => {
    const value = environment[variableName];

    return (
      value !== undefined && value !== '' && value !== 'false' && value !== '0'
    );
  });
