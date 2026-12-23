import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type Framework,
  useFramework,
} from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { FrameworkSelector } from '~/components/LandingPage/FeaturesSection/FrameworkSelector';
import { CodePanel } from '~/components/ProductLanding/CodePanel';
import { CUSTOMIZATION_EXAMPLES } from '../customizationExamples';

type Scope = 'global' | 'local';

/** Frameworks where the global components only reach the raw string renderer. */
const FRAMEWORKS_WITHOUT_PROVIDER: readonly Framework[] = ['lit', 'vanilla'];

/** Where to declare custom components, in the chosen framework. */
export const ComponentsCode: FC = () => {
  const { global, local, footnote } = useIntlayer(
    'customization-section-markdown'
  );
  const { scope: scopeLabel } = useIntlayer('markdown-landing-essay');
  const { framework } = useFramework();
  const [scope, setScope] = useState<Scope>('global');
  const file = CUSTOMIZATION_EXAMPLES[framework][scope];

  const choices: SwitchSelectorChoices<Scope> = [
    { content: global.title, value: 'global' },
    { content: local.title, value: 'local' },
  ];

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-col items-start gap-3">
        <FrameworkSelector />
        <SwitchSelector
          choices={choices}
          value={scope}
          onChange={setScope}
          size="sm"
          aria-label={scopeLabel.value}
        />
      </div>
      <div dir="ltr">
        <CodePanel label={file.fileName} code={file.code} lang={file.lang} />
      </div>
      {!FRAMEWORKS_WITHOUT_PROVIDER.includes(framework) && (
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {footnote}
        </p>
      )}
    </div>
  );
};
