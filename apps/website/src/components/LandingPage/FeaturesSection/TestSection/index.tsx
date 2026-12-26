import { useDevice } from '@intlayer/design-system/hooks';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useStoryCount } from '~/components/ProductStory/studio/useStoryCount';
import { getCompactOutput } from '~/components/TranslationLandingPage/compactOutput';
import type { MotionValue } from '~/motion';
import { TerminalWindow } from '../TerminalWindow';
import {
  CHECK_COMMANDS,
  type CheckCommand,
  FILL_OUTPUT,
  getTestOutput,
} from './checkRun';

type TestSectionProps = { position: MotionValue<number> };

/** Terminal printing `intlayer test` along the scroll, or the command picked. */
export const TestSection: FC<TestSectionProps> = ({ position }) => {
  const { commandLabel } = useIntlayer('features-story');
  const { isMobile } = useDevice();
  const [command, setCommand] = useState<CheckCommand>('test');
  const [isFilled, setIsFilled] = useState(false);

  const lines = useMemo(() => {
    const output = command === 'fill' ? FILL_OUTPUT : getTestOutput(isFilled);

    return isMobile ? getCompactOutput(output) : output;
  }, [command, isFilled, isMobile]);
  const printedCount = useStoryCount(position, [2.55, 2.95], lines.length);
  const isPicked = command === 'fill' || isFilled;

  const runCommand = (nextCommand: CheckCommand) => {
    setCommand(nextCommand);
    if (nextCommand === 'fill') setIsFilled(true);
  };

  return (
    <TerminalWindow
      command={`npx intlayer ${command}`}
      lines={lines}
      shownCount={isPicked ? lines.length : printedCount}
      selector={
        <SwitchSelector
          aria-label={commandLabel.value}
          size="sm"
          shape="squircle"
          value={command}
          onChange={runCommand}
          choices={CHECK_COMMANDS.map((value) => ({ value, content: value }))}
        />
      }
    />
  );
};
