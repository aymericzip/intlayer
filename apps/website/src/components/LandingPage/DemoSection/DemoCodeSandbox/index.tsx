import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTheme } from '~/providers/ThemeProvider';
import { DemoFrame, type DemoFrameProps } from '../DemoFrame';

type DemoCodeSandboxProps = Pick<DemoFrameProps, 'isHidden'> & {
  repoPath: string;
  framework: string;
};

/** Template of a framework, opened in the Intlayer IDE. */
export const DemoCodeSandbox: FC<DemoCodeSandboxProps> = ({
  repoPath,
  framework,
  isHidden,
}) => {
  const content = useIntlayer('demo-code-sandbox');
  const { resolvedTheme } = useTheme();

  return (
    <DemoFrame
      src={`https://ide.intlayer.org${repoPath}?embed=1&file=intlayer.config.ts&theme=${resolvedTheme}&framework=${framework}`}
      title={content.demoCodesandboxHowToInternationalize({ framework }).value}
      isHidden={isHidden}
    />
  );
};
