import { useDevice } from '@intlayer/design-system/hooks';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CommandLine } from '~/components/TranslationLandingPage/CommandLine';
import { getCompactOutput } from '~/components/TranslationLandingPage/compactOutput';
import { TerminalOutput } from '~/components/TranslationLandingPage/TerminalOutput';
import { getTranslationRun } from '~/components/TranslationLandingPage/translationRun';

const { command, output } = getTranslationRun({
  subject: 'content',
  locales: ['fr', 'es'],
  provider: 'intlayer',
});
const compactOutput = getCompactOutput(output);

/** `intlayer fill`, with what it prints. */
export const TerminalVisual: FC = () => {
  const { isMobile } = useDevice();
  const { copyLabel } = useIntlayer('features-story');

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <CommandLine
        command={command}
        copyLabel={copyLabel.value}
        className="max-md:text-xs"
      />
      <TerminalOutput
        lines={isMobile ? compactOutput : output}
        className="min-h-0 overflow-y-auto leading-5 max-md:text-[11px] md:text-xs"
      />
    </div>
  );
};
