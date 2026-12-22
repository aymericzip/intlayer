'use client';

import { useIntlayer } from 'next-intlayer';
import type { FC, ReactNode } from 'react';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { createDemoState } from '../../components/ui/createDemoState';
import { InlineCode } from '../../components/ui/InlineCode';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { TabPanel } from '../../components/ui/TabPanel';
import { LinguiDemo } from './LinguiDemo';
import { NextI18nextClientDemo } from './NextI18nextClientDemo';
import { NextIntlClientDemo } from './NextIntlClientDemo';
import { ReactIntlDemo } from './ReactIntlDemo';

const useAdapter = createDemoState<Adapter>();
const useCount = createDemoState<number>();

/** Config file of the app, the one that registers the adapter. */
const CONFIG_FILE_NAME = 'next.config.mjs';

const ADAPTERS = ['nextIntl', 'nextI18next', 'reactIntl', 'lingui'] as const;

type Adapter = (typeof ADAPTERS)[number];

/** Adapters that also run in a Server Component, rendered by `CompatDemo`. */
const SERVER_ADAPTERS = ['nextIntl', 'nextI18next'] as const;

export type ServerAdapter = (typeof SERVER_ADAPTERS)[number];

const isServerAdapter = (adapterName: Adapter): adapterName is ServerAdapter =>
  (SERVER_ADAPTERS as readonly Adapter[]).includes(adapterName);

type AdapterSetup = {
  /** Name of the original library, shown in the switch. */
  library: string;
  /** Client Component reading the messages, driven by the counter. */
  ClientDemo: FC<{ count: number }>;
  /** Files of the Client and of the Server Component, when there is one. */
  fileNames: { client: string; server?: string };
  /** Imports of an app, as written with that library. */
  importCode: string;
  /** `next.config.mjs` of that app. */
  configCode: string;
  /** Content file holding the messages. */
  messagesFile: string;
};

/** `next.config.mjs` of a library without a Next.js plugin. */
const DETECTED_ADAPTER_CONFIG_CODE =
  "import { withIntlayer } from 'next-intlayer/server';\n\n// Detects the installed adapter\nexport default withIntlayer(nextConfig);";

const ADAPTER_SETUPS: Record<Adapter, AdapterSetup> = {
  nextIntl: {
    library: 'next-intl',
    ClientDemo: NextIntlClientDemo,
    fileNames: {
      client: 'NextIntlClientDemo.tsx',
      server: 'NextIntlServerDemo.tsx',
    },
    importCode: "import { useTranslations } from 'next-intl';",
    configCode:
      "import { createNextIntlPlugin } from '@intlayer/next-intl/plugin';\n\nexport default createNextIntlPlugin()(nextConfig);",
    messagesFile: 'compatDemo.content.ts',
  },
  nextI18next: {
    library: 'next-i18next',
    ClientDemo: NextI18nextClientDemo,
    fileNames: {
      client: 'NextI18nextClientDemo.tsx',
      server: 'NextI18nextServerDemo.tsx',
    },
    importCode:
      "// Server Component\nimport { getT } from 'next-i18next/server';\nimport { Trans } from 'react-i18next/TransWithoutContext';\n\n// Client Component\nimport { Trans, useT } from 'next-i18next/client';",
    configCode:
      "import { withI18next } from '@intlayer/next-i18next/plugin';\n\nexport default withI18next(nextConfig);",
    messagesFile: 'compatDemoI18next.content.ts',
  },
  reactIntl: {
    library: 'react-intl',
    ClientDemo: ReactIntlDemo,
    fileNames: { client: 'ReactIntlDemo.tsx' },
    importCode:
      "import { FormattedMessage, useIntl } from '@intlayer/react-intl';",
    configCode: DETECTED_ADAPTER_CONFIG_CODE,
    messagesFile: 'compatDemo.content.ts',
  },
  lingui: {
    library: 'Lingui',
    ClientDemo: LinguiDemo,
    fileNames: { client: 'LinguiDemo.tsx' },
    importCode: "import { Trans, useLingui } from '@intlayer/lingui';",
    configCode: DETECTED_ADAPTER_CONFIG_CODE,
    messagesFile: 'compatDemo.content.ts',
  },
};

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

type CompatTabsProps = {
  /** Server Components of the adapters that have one, rendered on the server. */
  serverDemos: Record<ServerAdapter, ReactNode>;
};

/** One rendering of a demo, with the file that produced it. */
const RenderedDemo: FC<{
  fileName: string;
  caption: ReactNode;
  children: ReactNode;
}> = ({ fileName, caption, children }) => (
  <Panel
    title={
      <span className="flex flex-wrap items-baseline justify-between gap-2">
        {caption}
        <span dir="ltr" className="font-mono text-xs text-neutral">
          {fileName}
        </span>
      </span>
    }
  >
    {children}
  </Panel>
);

/**
 * The same messages read through the i18n libraries, with their own API.
 * The adapters follow the Intlayer locale, so the language switch of the
 * page translates every tab.
 */
export const CompatTabs: FC<CompatTabsProps> = ({ serverDemos }) => {
  const content = useIntlayer('compat-card');
  const [adapter, setAdapter] = useAdapter('nextIntl');
  const [count, setCount] = useCount(0);

  const descriptions: Record<Adapter, ReactNode> = {
    nextIntl: content.libraries.nextIntl,
    nextI18next: content.libraries.nextI18next,
    reactIntl: content.libraries.reactIntl,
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
        const { ClientDemo, fileNames, importCode, configCode, messagesFile } =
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

            {isServerAdapter(adapterName) && fileNames.server ? (
              <div className="grid gap-4">
                <RenderedDemo
                  caption={content.serverPanel}
                  fileName={fileNames.server}
                >
                  {serverDemos[adapterName]}
                </RenderedDemo>
                <RenderedDemo
                  caption={content.clientPanel}
                  fileName={fileNames.client}
                >
                  <ClientDemo count={count} />
                </RenderedDemo>
              </div>
            ) : (
              <ClientDemo count={count} />
            )}

            <div className="grid gap-4">
              <Panel title={content.importTitle}>
                <CodeBlock
                  code={importCode}
                  className="wrap-break-word whitespace-pre-wrap"
                />
              </Panel>
              <Panel title={CONFIG_FILE_NAME}>
                <CodeBlock
                  code={configCode}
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
