import { isMaskedAPIKey } from '@utils/aiCredits';
import type { ProjectConfiguration } from '@/types/project.types';

/**
 * Keeps the stored AI key of a configuration sent back by a client, which
 * never received it: the client sends no key, or the masked one.
 *
 * @param configuration - Configuration sent by the client.
 * @param storedConfiguration - Configuration it replaces.
 */
export const keepStoredAPIKey = <
  Configuration extends Partial<Pick<ProjectConfiguration, 'ai'>>,
>(
  configuration: Configuration,
  storedConfiguration?: Partial<Pick<ProjectConfiguration, 'ai'>> | null
): Configuration => {
  const { ai } = configuration;

  if (!ai || (ai.apiKey && !isMaskedAPIKey(ai.apiKey))) return configuration;

  const { apiKey: _apiKey, ...aiOptions } = ai;
  const storedAPIKey = storedConfiguration?.ai?.apiKey;

  return {
    ...configuration,
    ai: { ...aiOptions, ...(storedAPIKey && { apiKey: storedAPIKey }) },
  };
};
