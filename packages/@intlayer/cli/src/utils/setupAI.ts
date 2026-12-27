import type { AIConfig, AIOptions } from '@intlayer/ai';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger, type logger } from '@intlayer/config/logger';
import {
  type IntlayerConfig,
  isLocalAgentProvider,
  type LocalAgentProvider,
} from '@intlayer/types/config';
import { checkAIAccess } from './checkAccess';
import { createLocalAgentModel } from './localAgent/createLocalAgentModel';
import { LOCAL_AGENTS } from './localAgent/localAgents';

export type AIClient = typeof import('@intlayer/ai');

type SetupAIResult = {
  aiClient?: AIClient;
  aiConfig?: AIConfig;
  isCustomAI: boolean;
  hasAIAccess: boolean;
};

// Disable warnings from the AI SDK
globalThis.AI_SDK_LOG_WARNINGS = false;

const logAIConfig = (aiOptions: AIOptions, appLogger: typeof logger) => {
  appLogger([
    colorize('Provider:', ANSIColors.GREY_DARK),
    colorize(aiOptions?.provider ?? '(default)', ANSIColors.BLUE),
    colorize('- Model:', ANSIColors.GREY_DARK),
    colorize(aiOptions?.model ?? '(default)', ANSIColors.BLUE),
    colorize('- API Key:', ANSIColors.GREY_DARK),
    colorize(aiOptions?.apiKey ? '✓' : '(not set)', ANSIColors.BLUE),
  ]);
};

/**
 * Configures a coding agent CLI (Claude Code, Codex, OpenCode) as AI provider.
 * Never falls back to the backend, which would spend credits instead of the
 * account the user asked for.
 */
const setupLocalAgent = async (
  provider: LocalAgentProvider,
  aiOptions: AIOptions,
  appLogger: typeof logger
): Promise<SetupAIResult> => {
  const { label, defaultModel } = LOCAL_AGENTS[provider];
  const model = aiOptions.model as string | undefined;

  let aiClient: AIClient;

  try {
    aiClient = await import('@intlayer/ai');
  } catch {
    appLogger(
      [
        colorize('Install the', ANSIColors.GREY),
        colorize('@intlayer/ai', ANSIColors.GREY_LIGHT),
        colorize(`package to translate with ${label}`, ANSIColors.GREY),
      ],
      { level: 'error' }
    );

    return { isCustomAI: false, hasAIAccess: false };
  }

  appLogger([
    colorize('Provider:', ANSIColors.GREY_DARK),
    colorize(label, ANSIColors.BLUE),
    colorize('- Model:', ANSIColors.GREY_DARK),
    colorize(model ?? defaultModel ?? '(default)', ANSIColors.BLUE),
  ]);

  return {
    aiClient,
    aiConfig: {
      model: createLocalAgentModel(provider, model),
      dataSerialization: aiOptions.dataSerialization,
    },
    isCustomAI: true,
    hasAIAccess: true,
  };
};

/**
 * Checks if the @intlayer/ai package is available and configured when an API key is provided.
 * If API key is present but package is missing, logs a warning.
 * Also checks if the user has access to AI (either via local key or CMS auth).
 */
export const setupAI = async (
  configuration: IntlayerConfig,
  aiOptions?: AIOptions
): Promise<SetupAIResult | undefined> => {
  const appLogger = getAppLogger(configuration);

  const projectOptions = configuration.ai as AIOptions | undefined;
  const provider = aiOptions?.provider ?? projectOptions?.provider;

  if (isLocalAgentProvider(provider)) {
    // The model of the project belongs to the provider of the project
    const model =
      aiOptions?.model ??
      (projectOptions?.provider === provider
        ? projectOptions.model
        : undefined);

    return setupLocalAgent(
      provider,
      { ...projectOptions, ...aiOptions, provider, model } as AIOptions,
      appLogger
    );
  }

  const isLocalAI =
    aiOptions?.apiKey ||
    aiOptions?.provider === 'ollama' ||
    configuration.ai?.apiKey ||
    configuration.ai?.provider === 'ollama';

  if (isLocalAI) {
    // Try to import the AI package for local AI usage
    let aiClient: AIClient | undefined;

    try {
      aiClient = await import('@intlayer/ai');
    } catch {
      // Package not installed - log warning and fall back to backend
      appLogger(
        [
          colorize('Using your API key, you can install the', ANSIColors.GREY),
          colorize('@intlayer/ai', ANSIColors.GREY_LIGHT),
          colorize(
            'package to run the process locally, with no dependency on the Intlayer server',
            ANSIColors.GREY
          ),
        ],
        {
          level: 'warn',
        }
      );

      // Fall back to backend API check
      const hasAIAccess = await checkAIAccess(configuration, aiOptions);
      logAIConfig(aiOptions ?? {}, appLogger);
      return {
        isCustomAI: false,
        hasAIAccess,
      };
    }

    // Package found - now configure it (errors here should propagate, not fall back)
    appLogger([
      colorize('@intlayer/ai', ANSIColors.GREY_LIGHT),
      colorize('found - Run process locally', ANSIColors.GREY_DARK),
    ]);

    const aiConfig = await aiClient.getAIConfig({
      userOptions: aiOptions,
      // The model of a coding agent means nothing to another provider
      projectOptions: (isLocalAgentProvider(projectOptions?.provider)
        ? { ...projectOptions, model: undefined }
        : projectOptions) as AIOptions,
      accessType: ['public'],
    });

    logAIConfig(aiOptions ?? {}, appLogger);

    return {
      aiClient,
      aiConfig,
      isCustomAI: true,
      hasAIAccess: true, // Local AI always has access
    };
  }

  // No local AI configured - use backend API
  const hasAIAccess = await checkAIAccess(configuration, aiOptions);
  logAIConfig(aiOptions ?? {}, appLogger);

  return {
    isCustomAI: false,
    hasAIAccess,
  };
};
