import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CopyableCode } from '#components/EmptyState/SetupSteps';
import { AuthLayout, AuthPanel } from '../AuthPanel';

type CliCommandPanelProps = {
  /** Command that opens this page with the port of its local server */
  command: string;
};

/**
 * Shown when a CLI page is opened without the port of the local CLI server:
 * how to start again from the terminal.
 */
export const CliCommandPanel: FC<CliCommandPanelProps> = ({ command }) => {
  const { noPort } = useIntlayer('cli-login-flow');

  return (
    <AuthLayout>
      <AuthPanel
        glyph="terminal"
        title={noPort.title}
        description={noPort.description}
      >
        <CopyableCode code={command} className="items-center" />
      </AuthPanel>
    </AuthLayout>
  );
};
