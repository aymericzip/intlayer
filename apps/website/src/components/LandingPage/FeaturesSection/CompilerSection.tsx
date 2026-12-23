import { IDE } from '@intlayer/design-system/ide';
import type { MotionValue } from 'framer-motion';
import { type FC, useMemo } from 'react';
import { useStoryReached } from '~/components/ProductStory/studio/useStoryCount';
import {
  EXTRACT_FRAMEWORKS,
  getExtractedContent,
  getExtractSample,
} from '~/components/TranslationLandingPage/extractSamples';
import { useFramework } from './FrameworkContext';
import { FrameworkSelector } from './FrameworkSelector';

const CONFIGURATION_FILE = `import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
};

export default config;`;

const toCodeFence = (lang: string, code: string): string =>
  `\`\`\`${lang}\n${code}\n\`\`\``;

type CompilerSectionProps = { position: MotionValue<number> };

/** Component with hardcoded texts, then the content file the compiler writes. */
export const CompilerSection: FC<CompilerSectionProps> = ({ position }) => {
  const { framework } = useFramework();
  const isExtracted = useStoryReached(position, 0.85);

  // The IDE goes back to its active tab when its pages change
  const pages = useMemo(() => {
    const sample = getExtractSample(framework);

    return [
      {
        path: sample.componentPath,
        content: toCodeFence(sample.lang, sample.before),
        // The component imports nothing yet that tells these from React
        logo:
          framework === 'solid' || framework === 'preact'
            ? framework
            : undefined,
        isOpen: true,
      },
      {
        path: sample.contentPath,
        content: toCodeFence('ts', getExtractedContent(sample.dictionaryKey)),
        isOpen: true,
      },
      {
        path: 'intlayer.config.ts',
        content: toCodeFence('ts', CONFIGURATION_FILE),
        isOpen: true,
      },
    ];
  }, [framework]);

  return (
    <div className="flex h-full flex-col items-center gap-2 md:gap-3">
      <div className="min-h-0 w-full flex-1">
        <IDE
          key={framework}
          pages={pages}
          activeTab={isExtracted ? 1 : 0}
          className="h-full shadow-lg"
        />
      </div>
      <FrameworkSelector frameworks={[...EXTRACT_FRAMEWORKS]} />
    </div>
  );
};
