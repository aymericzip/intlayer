import type { AIOptions } from '@intlayer/ai';
import { isLocalAgentProvider } from '@intlayer/types/config';
import { getProjectById } from '@services/project.service';
import { isUsingPlatformAIKey } from '@utils/aiCredits';
import { isSelfHosted } from '@utils/isSelfHosted';
import type {
  Project,
  ProjectAPI,
  ProjectConfiguration,
} from '@/types/project.types';
import {
  keepPlatformKeyOptions,
  withPublicEndpoint,
} from './sanitizeClientAIOptions';

/**
 * Returns the project AI configuration as AI options, or `undefined` when the
 * project disabled its own key (`isOwnAPIKeyEnabled: false`) to run on the
 * plan credits instead. Without a key of its own, a project only keeps the
 * options that do not choose the provider. Self-hosted instances ignore both:
 * they have no platform key to fall back on. A coding agent (`claude-code`…)
 * is never kept: only the CLI can run it.
 */
export const resolveProjectAIOptions = (
  aiConfiguration: ProjectConfiguration['ai'] | undefined
): AIOptions | undefined => {
  if (!aiConfiguration) return undefined;

  const {
    isOwnAPIKeyEnabled,
    apiKeyConfigured: _apiKeyConfigured,
    ...aiOptions
  } = aiConfiguration;

  if (isOwnAPIKeyEnabled === false && !isSelfHosted()) return undefined;

  const sentAIOptions = aiOptions as AIOptions;

  if (isLocalAgentProvider(sentAIOptions.provider)) {
    return keepPlatformKeyOptions(sentAIOptions);
  }

  // A masked key still stands for the project's own one
  const isOnPlatformKey =
    !aiOptions.apiKey &&
    !isSelfHosted() &&
    isUsingPlatformAIKey([sentAIOptions]);

  // The endpoint and provider of the project never receive Intlayer's key
  if (isOnPlatformKey) return keepPlatformKeyOptions(sentAIOptions);

  return isSelfHosted() ? sentAIOptions : withPublicEndpoint(sentAIOptions);
};

/**
 * Returns the project's AI options with the real (unmasked) API key.
 *
 * The session project has its API key masked for security. This function
 * detects a masked key and re-fetches the project from the DB to recover
 * the real key for use in server-side AI calls.
 */
export const getProjectAIOptions = async (
  project: Project | ProjectAPI | null | undefined
): Promise<AIOptions | undefined> => {
  const sessionOptions = resolveProjectAIOptions(project?.configuration?.ai);

  if (!sessionOptions?.apiKey?.includes('*')) {
    return sessionOptions;
  }

  const realProject = await getProjectById(String(project?.id));
  return (
    resolveProjectAIOptions(realProject?.configuration?.ai) ?? sessionOptions
  );
};
