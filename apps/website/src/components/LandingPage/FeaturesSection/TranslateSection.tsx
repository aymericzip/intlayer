import { useDevice } from '@intlayer/design-system/hooks';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useStoryCount } from '~/components/ProductStory/studio/useStoryCount';
import {
  type AIProviderId,
  getAIProvider,
} from '~/components/TranslationLandingPage/aiProviders';
import { TARGET_LOCALES } from '~/components/TranslationLandingPage/bookingSample';
import { getCompactOutput } from '~/components/TranslationLandingPage/compactOutput';
import { getTranslationRun } from '~/components/TranslationLandingPage/translationRun';
import type { MotionValue } from '~/motion';
import { TerminalWindow } from './TerminalWindow';

const PROVIDERS = [
  'openai',
  'anthropic',
  'mistral',
  'ollama',
] as const satisfies readonly AIProviderId[];

type Provider = (typeof PROVIDERS)[number];

type TranslateSectionProps = { position: MotionValue<number> };

/** `intlayer fill` on the developer's machine, with the AI they choose. */
export const TranslateSection: FC<TranslateSectionProps> = ({ position }) => {
  const { providerLabel } = useIntlayer('features-story');
  const { isMobile } = useDevice();
  const [provider, setProvider] = useState<Provider>('openai');
  const { command, output } = useMemo(() => {
    const run = getTranslationRun({
      subject: 'content',
      locales: TARGET_LOCALES,
      provider,
    });

    return isMobile
      ? {
          // The other flags can also come from the configuration
          command: `npx intlayer fill --provider ${provider}`,
          output: getCompactOutput(run.output),
        }
      : run;
  }, [provider, isMobile]);
  const printedCount = useStoryCount(position, [1.55, 1.95], output.length);

  return (
    <TerminalWindow
      command={command}
      lines={output}
      shownCount={printedCount}
      selector={
        <SwitchSelector
          aria-label={providerLabel.value}
          size="sm"
          shape="squircle"
          value={provider}
          onChange={setProvider}
          choices={PROVIDERS.map((value) => {
            const { name, logo } = getAIProvider(value);

            return {
              value,
              content: (
                <span className="flex items-center gap-1.5">
                  {logo && <TechLogo name={logo} className="size-3.5" />}
                  <span className="max-md:sr-only">{name}</span>
                </span>
              ),
            };
          })}
        />
      }
    />
  );
};
