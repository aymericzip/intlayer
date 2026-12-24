import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EXTRACT_FRAMEWORKS } from '~/components/TranslationLandingPage/extractSamples';
import { CompilerSection } from '../CompilerSection';
import { FrameworkSelector } from '../FrameworkSelector';
import { IDESection } from '../IDESection';

type DeclarationMode = 'manual' | 'compiler';

/** Project to translate: content files written by hand, or by the compiler. */
export const DeclarationSection: FC = () => {
  const { modeLabel, manual, compiler } = useIntlayer('features-story');
  const [mode, setMode] = useState<DeclarationMode>('manual');

  return (
    <div className="flex h-full flex-col items-center gap-2 md:gap-3">
      <div className="min-h-0 w-full flex-1">
        {mode === 'manual' ? <IDESection /> : <CompilerSection />}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <SwitchSelector
          aria-label={modeLabel.value}
          choices={[
            { content: manual, value: 'manual' },
            { content: compiler, value: 'compiler' },
          ]}
          value={mode}
          onChange={setMode}
          size="sm"
          color="text"
          itemClassName="text-nowrap"
        />
        <FrameworkSelector
          frameworks={mode === 'compiler' ? [...EXTRACT_FRAMEWORKS] : undefined}
        />
      </div>
    </div>
  );
};
