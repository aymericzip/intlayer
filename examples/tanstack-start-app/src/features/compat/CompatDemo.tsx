import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { InlineCode } from '../../components/ui/InlineCode';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { TabPanel } from '../../components/ui/TabPanel';
import { LinguiDemo } from './LinguiDemo';
import { ReactI18nextDemo } from './ReactI18nextDemo';
import { ReactIntlDemo } from './ReactIntlDemo';
import { UseIntlDemo } from './UseIntlDemo';

const ADAPTERS = ['reactI18next', 'reactIntl', 'useIntl', 'lingui'] as const;

type Adapter = (typeof ADAPTERS)[number];

type AdapterSetup = {
  /** Name of the original library, shown in the switch. */
  library: string;
  Demo: FC<{ count: number }>;
  /** Import of the original library, as written in an app. */
  importCode: string;
  /** `vite.config.ts` of an app that keeps that import. */
  pluginCode: string;
  /** Content file holding the messages. */
  messagesFile: string;
};

const ADAPTER_SETUPS: Record<Adapter, AdapterSetup> = {
  reactI18next: {
    library: 'react-i18next',
    Demo: ReactI18nextDemo,
    importCode: "import { Trans, useTranslation } from 'react-i18next';",
    pluginCode:
      "import { reactI18nextVitePlugin } from '@intlayer/react-i18next/plugin';\n\nplugins: [tanstackStart(), viteReact(), reactI18nextVitePlugin()]",
    messagesFile: 'compatDemoI18next.content.ts',
  },
  reactIntl: {
    library: 'react-intl',
    Demo: ReactIntlDemo,
    importCode: "import { FormattedMessage, useIntl } from 'react-intl';",
    pluginCode:
      "import { reactIntlVitePlugin } from '@intlayer/react-intl/plugin';\n\nplugins: [tanstackStart(), viteReact(), reactIntlVitePlugin()]",
    messagesFile: 'compatDemo.content.ts',
  },
  useIntl: {
    library: 'use-intl',
    Demo: UseIntlDemo,
    importCode: "import { useTranslations } from 'use-intl';",
    pluginCode:
      "import { useIntlVitePlugin } from '@intlayer/use-intl/plugin';\n\nplugins: [tanstackStart(), viteReact(), useIntlVitePlugin()]",
    messagesFile: 'compatDemo.content.ts',
  },
  lingui: {
    library: 'Lingui',
    Demo: LinguiDemo,
    importCode: "import { Trans, useLingui } from '@lingui/react';",
    pluginCode:
      "import { linguiVitePlugin } from '@intlayer/lingui/plugin';\n\nplugins: [tanstackStart(), viteReact(), linguiVitePlugin()]",
    messagesFile: 'compatDemo.content.ts',
  },
};

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * The same messages read through four i18n libraries, with their own API.
 * The adapters follow the Intlayer locale, so the language switch of the
 * page translates every tab.
 */
export const CompatDemo: FC = () => {
  const content = useIntlayer('compat-card');
  const [adapter, setAdapter] = useState<Adapter>('reactI18next');
  const [count, setCount] = useState(0);

  const descriptions: Record<Adapter, ReactNode> = {
    reactI18next: content.libraries.reactI18next,
    reactIntl: content.libraries.reactIntl,
    useIntl: content.libraries.useIntl,
    lingui: content.libraries.lingui,
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SegmentedControl
          label={content.libraryLabel.value}
          value={adapter}
          onChange={setAdapter}
          options={ADAPTERS.map((adapterName) => ({
            value: adapterName,
            label: ADAPTER_SETUPS[adapterName].library,
          }))}
        />
        <div className="flex items-center gap-2 text-sm">
          <span className="text-neutral">{content.counter.label}</span>
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1">
            <button
              type="button"
              aria-label={content.counter.decrement.value}
              disabled={count === 0}
              onClick={() => setCount((value) => Math.max(0, value - 1))}
              className={STEPPER_BUTTON_CLASS_NAME}
            >
              −
            </button>
            <output
              aria-live="polite"
              className="w-8 text-center font-mono tabular-nums"
            >
              {count}
            </output>
            <button
              type="button"
              aria-label={content.counter.increment.value}
              onClick={() => setCount((value) => value + 1)}
              className={STEPPER_BUTTON_CLASS_NAME}
            >
              +
            </button>
          </div>
        </div>
      </div>

      {ADAPTERS.map((adapterName) => {
        const { Demo, importCode, pluginCode, messagesFile } =
          ADAPTER_SETUPS[adapterName];

        return (
          <TabPanel
            key={adapterName}
            isActive={adapterName === adapter}
            className="flex flex-col gap-5"
          >
            <p className="text-sm leading-relaxed text-neutral">
              {descriptions[adapterName]}
            </p>

            <Demo count={count} />

            <div className="grid gap-4">
              <Panel title={content.importTitle}>
                <CodeBlock
                  code={importCode}
                  className="wrap-break-word whitespace-pre-wrap"
                />
              </Panel>
              <Panel title={content.pluginTitle}>
                <CodeBlock
                  code={pluginCode}
                  className="wrap-break-word whitespace-pre-wrap"
                />
              </Panel>
            </div>

            <p className="text-sm leading-relaxed text-neutral">
              <InlineCode>{messagesFile}</InlineCode> ·{' '}
              {content.messagesDescription}
            </p>
          </TabPanel>
        );
      })}

      <Notice>{content.directImportNote}</Notice>
    </div>
  );
};
