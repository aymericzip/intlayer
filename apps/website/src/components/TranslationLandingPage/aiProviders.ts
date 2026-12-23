import type { TechLogoName } from '@intlayer/design-system/tech-logo';

export type AIProviderSample = {
  /** Value of `ai.provider` and of `--provider`. */
  id: string;
  name: string;
  logo?: TechLogoName;
  /** Model shown in the samples, one the provider really has. */
  model?: string;
  /** Variable used by `intlayer init ai`; none for local models. */
  keyVariable?: string;
};

/**
 * Providers of `intlayer init ai` (`@intlayer/engine` `aiSetup.ts`). Those
 * without an API key are left out: but for Ollama, the CLI only calls a
 * provider directly when a key is set.
 */
export const AI_PROVIDERS = [
  {
    id: 'openai',
    name: 'OpenAI',
    logo: 'openai',
    model: 'gpt-5.6-terra',
    keyVariable: 'OPENAI_API_KEY',
  },
  {
    id: 'anthropic',
    name: 'Claude',
    logo: 'claude',
    model: 'claude-haiku-5-5',
    keyVariable: 'ANTHROPIC_API_KEY',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    logo: 'mistral',
    model: 'mistral-small-latest',
    keyVariable: 'MISTRAL_API_KEY',
  },
  { id: 'ollama', name: 'Ollama', logo: 'ollama', model: 'llama3.2' },
  {
    id: 'gemini',
    name: 'Gemini',
    logo: 'gemini',
    keyVariable: 'GOOGLE_GENERATIVE_AI_API_KEY',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    logo: 'deepseek',
    model: 'deepseek-chat',
    keyVariable: 'DEEPSEEK_API_KEY',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    keyVariable: 'OPENROUTER_API_KEY',
  },
  { id: 'groq', name: 'Groq', keyVariable: 'GROQ_API_KEY' },
  { id: 'fireworks', name: 'Fireworks', keyVariable: 'FIREWORKS_API_KEY' },
  {
    id: 'togetherai',
    name: 'Together AI',
    keyVariable: 'TOGETHER_AI_API_KEY',
  },
  { id: 'moonshotai', name: 'Moonshot AI', keyVariable: 'MOONSHOT_API_KEY' },
  { id: 'alibaba', name: 'Alibaba', keyVariable: 'ALIBABA_API_KEY' },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    keyVariable: 'HUGGINGFACE_API_KEY',
  },
] as const satisfies readonly AIProviderSample[];

export type AIProviderId = (typeof AI_PROVIDERS)[number]['id'];

export const getAIProvider = (id: AIProviderId): AIProviderSample =>
  AI_PROVIDERS.find((provider) => provider.id === id) ?? AI_PROVIDERS[0];

/** `ai` block of `intlayer.config.ts` for a provider. */
export const getAIConfigCode = ({
  id,
  model = 'your-model',
  keyVariable,
}: AIProviderSample): string =>
  [
    'const config: IntlayerConfig = {',
    '  ai: {',
    `    provider: "${id}",`,
    `    model: "${model}",`,
    ...(keyVariable ? [`    apiKey: process.env.${keyVariable},`] : []),
    '    applicationContext: "Booking app for restaurants",',
    '  },',
    '};',
  ].join('\n');
