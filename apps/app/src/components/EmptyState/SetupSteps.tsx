import { CopyButton } from '@intlayer/design-system/copy-button';
import { CodeBlock } from '@intlayer/design-system/ide';
import { Step, Steps } from '@intlayer/design-system/steps';
import type { FC } from 'react';

/** Publishes the declarations in intlayer.config.ts to the CMS. */
export const PUSH_CONFIGURATION_COMMAND = 'npx intlayer config push';

type SetupStep = {
  title: string;
  code: string;
  lang?: 'bash' | 'typescript';
};

/** Compact documentation steps with individually copyable examples. */
export const SetupSteps: FC<{ steps: SetupStep[] }> = ({ steps }) => (
  <Steps spacing="sm" className="w-xl max-w-full text-start text-sm">
    {steps.map(({ title, code, lang = 'bash' }, index) => (
      <Step key={code} number={index + 1} title={title}>
        <div
          dir="ltr"
          className="flex items-start gap-2 rounded-lg bg-neutral/10 px-3 py-2 text-start"
        >
          <CodeBlock lang={lang} className="flex-1">
            {code}
          </CodeBlock>
          <CopyButton content={code} />
        </div>
      </Step>
    ))}
  </Steps>
);
