import { useIntlayer } from 'next-intlayer';
import type { FC, ReactNode } from 'react';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Notice } from '../../components/ui/Notice';
import { ClientPanel } from './ClientPanel';
import { ServerPanel } from './ServerPanel';

/** Head of both panels: the imports and the call are the same. */
const SHARED_CALLS = `import { useIntlayer, useLocale } from 'next-intlayer';
import { useNumber } from 'next-intlayer/format';

const content = useIntlayer('server-client-demo');`;

/** The head of one panel's file, under that panel. */
const FileHead: FC<{ fileName: string; code: string; children: ReactNode }> = ({
  fileName,
  code,
  children,
}) => (
  <div className="min-w-0">
    <code dir="ltr" className="font-mono text-xs font-medium">
      {fileName}
    </code>
    <p className="mt-2 text-sm leading-6 text-neutral">{children}</p>
    <CodeBlock
      code={code}
      className="mt-3 wrap-break-word whitespace-pre-wrap"
    />
  </div>
);

/**
 * Server Component rendering the same dictionary twice: in a Server Component
 * and in a Client Component, side by side.
 */
export const ServerClientDemo: FC = () => {
  const content = useIntlayer('server-client-card');

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <ServerPanel />
        <ClientPanel />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-4">
        <FileHead fileName="ServerPanel.tsx" code={SHARED_CALLS}>
          {content.serverRow}
        </FileHead>
        <FileHead
          fileName="ClientPanel.tsx"
          code={`'use client';\n\n${SHARED_CALLS}`}
        >
          {content.clientRow}
        </FileHead>
      </div>

      <Notice>{content.sameImport}</Notice>
    </div>
  );
};
