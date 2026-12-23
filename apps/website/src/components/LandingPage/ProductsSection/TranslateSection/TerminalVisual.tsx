import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CommandLine } from '~/components/TranslationLandingPage/CommandLine';
import { TerminalOutput } from '~/components/TranslationLandingPage/TerminalOutput';
import { getTranslationRun } from '~/components/TranslationLandingPage/translationRun';

const { command, output } = getTranslationRun({
  subject: 'content',
  locales: ['fr', 'es'],
  provider: 'intlayer',
});

/** `intlayer fill`, with what it prints. */
export const TerminalVisual: FC = () => {
  const { copyLabel } = useIntlayer('features-story');

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <CommandLine command={command} copyLabel={copyLabel.value} />
      <TerminalOutput
        lines={output}
        className="min-h-0 overflow-y-auto leading-5 max-md:max-h-56 md:text-xs"
      />
    </div>
  );
};
