import { usePersistedStore } from '@intlayer/design-system/hooks';
import { Link } from '@intlayer/design-system/link';
import { Popover, type PopoverXAlign } from '@intlayer/design-system/popover';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';

type SummarizeAIProps = {
  url: string;
  xAlign?: PopoverXAlign;
};

type Provider = {
  name: string;
  url: string;
  icon: ReactNode;
};

const getProviders = (message: string): Provider[] => [
  {
    name: 'ChatGPT',
    url: `https://chatgpt.com/?q=${message}`,
    icon: <TechLogo name="chatgpt" className="size-4" />,
  },
  {
    name: 'Claude',
    url: `https://claude.ai/new?q=${message}`,
    icon: <TechLogo name="anthropic" className="size-4" />,
  },
  {
    name: 'DeepSeek',
    // Dont works for now as DeepSeek does not support direct search
    url: `https://chat.deepseek.com/?q=${message}`,
    icon: <TechLogo name="deepseek" className="size-4" />,
  },
  {
    name: 'Google AI mode',
    url: `https://www.google.com/search?udm=50&aep=11&q=${message}`,
    icon: <TechLogo name="googleai" className="size-4" />,
  },
  {
    name: 'Gemini',
    // Dont works for now as Gemini does not support direct search
    url: `https://gemini.google.com/?q=${message}`,
    icon: <TechLogo name="gemini" className="size-4" />,
  },
  {
    name: 'Perplexity',
    url: `https://www.perplexity.ai/search/new?q=${message}`,
    icon: <TechLogo name="perplexity" className="size-4" />,
  },
  {
    name: 'Mistral',
    url: `https://chat.mistral.ai/chat/?q=${message}`,
    icon: <TechLogo name="mistral" className="size-4" />,
  },
  {
    name: 'Grok',
    url: ` https://x.com/i/grok?text=${message}`,
    icon: <TechLogo name="grok" className="size-4" />,
  },
];

export const SummarizeAI: FC<SummarizeAIProps> = ({ url, xAlign = 'end' }) => {
  const { title, description, summarizeLabel, summarizeMessage } =
    useIntlayer('summarize-ai');

  const { track } = useTracker();
  const message = summarizeMessage({ url: `${url}.md` });
  const providers = getProviders(message.value);

  const baseProvider = providers[0];
  const [selectedProviderName, setSelectedProviderName] = usePersistedStore<
    ReturnType<typeof getProviders>[number]['name']
  >('selected-provider', 'ChatGPT');

  const selectedProvider: Provider | undefined = providers.find(
    (provider) => provider.name === selectedProviderName
  );

  const displayedProvider = selectedProvider ?? baseProvider;

  return (
    <Popover identifier="summarize">
      <Link
        href={displayedProvider.url}
        onClick={() => track('documentation_summarized')}
        label={summarizeLabel({ provider: displayedProvider.name }).value}
        variant="hoverable"
        color="text"
        className="flex p-2"
      >
        {displayedProvider.icon}
      </Link>
      <Popover.Detail
        identifier="summarize"
        className="flex w-72 flex-col text-sm"
        xAlign={xAlign}
      >
        <div className="flex flex-col gap-1 border-b border-text/10 px-4 py-3">
          <strong className="text-balance">{title}</strong>
          <p className="text-xs text-pretty text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex flex-col p-1.5">
          {providers.map((provider) => (
            <Link
              key={provider.name}
              href={provider.url}
              label={summarizeLabel({ provider: provider.name }).value}
              variant="hoverable"
              color="text"
              roundedSize="sm"
              className="flex flex-row items-center gap-3 px-2.5 py-2"
              onClick={() => {
                track('documentation_summarized');
                setSelectedProviderName(provider.name);
              }}
            >
              {provider.icon}
              {provider.name}
            </Link>
          ))}
        </div>
      </Popover.Detail>
    </Popover>
  );
};
