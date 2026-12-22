'use client';

import { type FC, useState } from 'react';
import { cn } from './cn';
import { CodeBlock, getLanguageFromFileName } from './CodeBlock';
import { createDemoState } from './createDemoState';
import { CheckIcon, CopyIcon } from './icons';
import { TabPanel } from './TabPanel';

const useActiveName = createDemoState<string>();

/** A source file shown in the code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, usually imported with `?raw`. */
  code: string;
};

const COPY_FEEDBACK_DURATION = 1500;

/** Tabs of source files with a copy button. Every file stays in the HTML. */
export const CodeViewer: FC<{
  cardId: string;
  sources: readonly SourceFile[];
}> = ({ cardId, sources }) => {
  const [activeName, setActiveName] = useActiveName(
    sources[0]?.name ?? '',
    cardId
  );
  const [isCopied, setIsCopied] = useState(false);
  const activeSource =
    sources.find((source) => source.name === activeName) ?? sources[0];

  if (!activeSource) return null;

  const copyActiveSource = async () => {
    await navigator.clipboard.writeText(activeSource.code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), COPY_FEEDBACK_DURATION);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5">
        {sources.map((source) => (
          <button
            key={source.name}
            type="button"
            onClick={() => setActiveName(source.name)}
            className={cn(
              'h-7 shrink-0 cursor-pointer rounded-md px-2.5 font-mono text-xs transition-colors',
              source.name === activeSource.name
                ? 'bg-foreground/10 text-foreground'
                : 'text-neutral hover:text-foreground'
            )}
          >
            {source.name}
          </button>
        ))}
        <button
          type="button"
          onClick={copyActiveSource}
          aria-label="Copy"
          className="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground"
        >
          {isCopied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
      {sources.map((source) => (
        <TabPanel key={source.name} isActive={source === activeSource}>
          <CodeBlock
            code={source.code.trimEnd()}
            language={getLanguageFromFileName(source.name)}
            hasHangingIndent={false}
            className="max-h-128 overflow-auto p-4 leading-5"
          />
        </TabPanel>
      ))}
    </div>
  );
};
