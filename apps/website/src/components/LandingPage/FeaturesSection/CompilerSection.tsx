import { IDE } from '@intlayer/design-system/ide';
import { type FC, useMemo } from 'react';
import {
  getExtractedContent,
  getExtractSample,
} from '~/components/TranslationLandingPage/extractSamples';
import { useFramework } from './FrameworkContext';
import { getCodeDiff } from './StartSection/codeDiff';

const CONFIGURATION_DIFF = ` import { Locales, type IntlayerConfig } from "intlayer";

 const config: IntlayerConfig = {
   internationalization: {
     locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
     defaultLocale: Locales.ENGLISH,
   },
+  compiler: {
+    enabled: true,
+  },
 };

 export default config;`;

/** Texts of the extracted content file, after the lines reading them. */
const INLINE_VALUES = [
  { expressions: ['.dinnerForTwo'], value: 'Dinner for two' },
  {
    expressions: ['.freeCancellationUntilNoon'],
    value: 'Free cancellation until noon.',
  },
  { expressions: ['.book'], value: 'Book' },
];

const toCodeFence = (lang: string, code: string): string =>
  `\`\`\`${lang}\n${code}\n\`\`\``;

/** What the compiler changes in a component, and the content file it writes. */
export const CompilerSection: FC = () => {
  const { framework } = useFramework();

  const pages = useMemo(() => {
    const sample = getExtractSample(framework);

    return [
      {
        path: sample.componentPath,
        content: toCodeFence('diff', getCodeDiff(sample.before, sample.after)),
        // The path does not tell these from React
        logo:
          framework === 'solid' || framework === 'preact'
            ? framework
            : undefined,
        isOpen: true,
        inlineValues: INLINE_VALUES,
        definitions: [{ key: sample.dictionaryKey, path: sample.contentPath }],
      },
      {
        path: sample.contentPath,
        content: toCodeFence('ts', getExtractedContent(sample.dictionaryKey)),
        isOpen: true,
      },
      {
        path: 'intlayer.config.ts',
        content: toCodeFence('diff', CONFIGURATION_DIFF),
        isOpen: true,
      },
    ];
  }, [framework]);

  return <IDE key={framework} pages={pages} className="h-full shadow-lg" />;
};
