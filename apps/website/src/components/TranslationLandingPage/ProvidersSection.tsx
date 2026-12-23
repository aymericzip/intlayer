import { CodeBlock } from '@intlayer/design-system/ide';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import { Reveal } from '~/components/ProductLanding/motion';
import {
  AI_PROVIDERS,
  type AIProviderId,
  type AIProviderSample,
  getAIConfigCode,
  getAIProvider,
} from './aiProviders';
import { WordPicker } from './WordPicker';

const PROVIDERS: readonly (AIProviderSample & { id: AIProviderId })[] =
  AI_PROVIDERS;

/** Names of the providers, with the configuration of the chosen one. */
export const ProvidersSection: FC = () => {
  const { providers: content } = useIntlayer('translate-story');
  const [selectedId, setSelectedId] = useState<AIProviderId>('mistral');

  return (
    <section className="relative border-t border-text/15 bg-background">
      <div className="w-full px-4 py-20 sm:px-6 md:px-12 md:py-32">
        <Reveal className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h2 className="text-4xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl lg:col-span-7">
            {content.title}
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground lg:col-span-5">
            {content.description}
          </p>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-12 md:mt-16 lg:grid-cols-12">
          <WordPicker<AIProviderId>
            label={content.label.value}
            choices={PROVIDERS.map(({ id, name, logo }) => ({
              value: id,
              label: (
                <span className="inline-flex items-center gap-2">
                  {logo && (
                    <TechLogo
                      name={logo}
                      aria-hidden="true"
                      className="size-4 shrink-0 [&_path]:fill-current!"
                    />
                  )}
                  {name}
                </span>
              ),
            }))}
            selected={[selectedId]}
            onSelect={setSelectedId}
            className="content-start gap-x-6 gap-y-2 text-base md:text-lg lg:col-span-7"
          />
          <div className="min-w-0 lg:col-span-5">
            <div dir="ltr" className="min-h-56 text-left">
              <p className="mb-3 font-mono text-xs text-muted-foreground">
                intlayer.config.ts
              </p>
              <CodeBlock lang="ts" className="text-sm leading-6">
                {getAIConfigCode(getAIProvider(selectedId))}
              </CodeBlock>
            </div>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              <InlineCommands>{content.server}</InlineCommands>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
