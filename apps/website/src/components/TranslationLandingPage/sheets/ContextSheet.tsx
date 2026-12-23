import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { m } from 'framer-motion';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useFramework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { EASE_OUT } from '~/components/ProductLanding/motion';
import {
  BOOK_AS_NOUN,
  BOOKING_TEXTS,
  NATIVE_NAMES,
  TARGET_LOCALES,
  type TargetLocale,
} from '../bookingSample';
import { getExtractSample } from '../extractSamples';
import { WordPicker } from '../WordPicker';
import { Sheet } from './Sheet';

const [, , BOOK_TEXT] = BOOKING_TEXTS;

/** Request to the AI, cut down to the lines about the word. */
const getRequestLines = (
  componentPath: string,
  hasComponent: boolean
): string[] => [
  ...(hasComponent
    ? [
        `<component_source path="${componentPath}">`,
        '  …',
        `  <button type="submit">${BOOK_TEXT.values.en}</button>`,
        '  …',
        '</component_source>',
      ]
    : []),
  `{ "1": "${BOOK_TEXT.values.en}" }`,
];

/** The same word, translated with and without the code around it. */
export const ContextSheet: FC = () => {
  const { context: content } = useIntlayer('translate-story');
  const { framework } = useFramework();
  const [locale, setLocale] = useState<TargetLocale>('fr');
  const [hasComponent, setHasComponent] = useState(true);
  const translation = hasComponent
    ? BOOK_TEXT.values[locale]
    : BOOK_AS_NOUN[locale];

  return (
    <Sheet title={content.title} description={content.description}>
      <div className="flex flex-1 flex-col gap-8">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-text/10 py-3">
          <SwitchSelector
            aria-label={content.state.value}
            size="sm"
            value={hasComponent}
            onChange={setHasComponent}
            choices={[
              { content: content.alone, value: false },
              { content: content.withComponent, value: true },
            ]}
          />
          <WordPicker
            label={content.locales.value}
            choices={TARGET_LOCALES.map((value) => ({
              value,
              label: NATIVE_NAMES[value],
              locale: value,
            }))}
            selected={[locale]}
            onSelect={setLocale}
          />
        </div>

        <div className="grid flex-1 content-center gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <p
            aria-live="polite"
            className="min-w-0 text-7xl leading-[1.2] font-medium md:text-[9rem] lg:col-span-8 xl:text-[11rem]"
          >
            <span lang="en" className="block text-muted-foreground/50">
              {BOOK_TEXT.values.en}
            </span>
            <m.span
              key={translation}
              lang={locale}
              className="block text-foreground"
              initial={{ opacity: 0, y: '0.12em' }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
            >
              <bdi>{translation}</bdi>
            </m.span>
          </p>
          <div className="min-w-0 lg:col-span-4">
            <p className="mb-3 text-sm text-muted-foreground">{content.sent}</p>
            <pre
              dir="ltr"
              className="min-h-40 text-left font-mono text-xs leading-6 whitespace-pre-wrap text-foreground md:text-[13px]"
            >
              {getRequestLines(
                getExtractSample(framework).componentPath,
                hasComponent
              ).join('\n')}
            </pre>
            <p className="mt-4 text-sm text-muted-foreground">{content.note}</p>
          </div>
        </div>
      </div>
    </Sheet>
  );
};
