import type { AIOptions } from '@intlayer/ai';
import { AiProviders, isLocalAgentProvider } from '@intlayer/types/config';
import { fetchPublicHttpUrl, isPublicHttpUrl } from '@utils/isPublicUrl';
import { isSelfHosted } from '@utils/isSelfHosted';

/** Client options kept when the call runs on the platform or project key. */
const PLATFORM_KEY_ALLOWED_OPTIONS = [
  'temperature',
  'applicationContext',
  'dataSerialization',
] as const satisfies readonly (keyof AIOptions)[];

/** Providers whose default endpoint is the backend's own localhost. */
const LOCAL_PROVIDERS: readonly string[] = [
  AiProviders.OLLAMA,
  AiProviders.LMSTUDIO,
];

/** Whether the client sent its own (non-masked) provider key. */
const hasOwnAPIKey = (aiOptions: AIOptions): boolean =>
  !!aiOptions.apiKey && !aiOptions.apiKey.includes('*');

/** Keeps the options that do not route a call made on Intlayer's key. */
export const keepPlatformKeyOptions = (aiOptions: AIOptions): AIOptions =>
  Object.fromEntries(
    PLATFORM_KEY_ALLOWED_OPTIONS.filter(
      (optionName) => aiOptions[optionName] !== undefined
    ).map((optionName) => [optionName, aiOptions[optionName]])
  ) as AIOptions;

/**
 * Makes the provider call of these options refuse non-public addresses: the
 * endpoint is user-chosen, and can change between a check and the call.
 */
export const withPublicEndpoint = (aiOptions: AIOptions): AIOptions =>
  ({ ...aiOptions, fetch: fetchPublicHttpUrl }) as AIOptions;

/**
 * Restricts the AI options a client sends before they are merged with the
 * project and platform options:
 * - without its own key, only non-routing options are kept, so the platform
 *   or project key is never sent to a provider, `baseURL` or header the
 *   client picked (key exfiltration)
 * - with its own key, outside self-hosted, the endpoint must be a public
 *   address (SSRF): local providers need a public `baseURL`
 *
 * @param aiOptions - The validated `aiOptions` of the request body.
 * @returns The options to merge, or `null` when the endpoint is refused.
 */
export const sanitizeClientAIOptions = async (
  aiOptions: AIOptions | undefined
): Promise<AIOptions | undefined | null> => {
  if (!aiOptions) return aiOptions;

  if (!hasOwnAPIKey(aiOptions)) {
    return keepPlatformKeyOptions(aiOptions);
  }

  // Coding agents only run on the machine of the user, through the CLI
  if (isLocalAgentProvider(aiOptions.provider)) return null;

  if (isSelfHosted()) return aiOptions;

  const isEndpointAllowed = aiOptions.baseURL
    ? await isPublicHttpUrl(aiOptions.baseURL)
    : !LOCAL_PROVIDERS.includes(aiOptions.provider ?? '');

  return isEndpointAllowed ? withPublicEndpoint(aiOptions) : null;
};
