import { type Component, createSignal } from 'solid-js';
import { cn } from './cn';
import { CodeBlock, getLanguageFromFileName } from './CodeBlock';
import { CheckIcon, CopyIcon } from './icons';
import { TabPanel } from './TabPanel';

/** A source file shown in the code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, usually imported with `?raw`. */
  code: string;
};

const COPY_FEEDBACK_DURATION = 1500;

/** Tabs of source files with a copy button. Every file stays in the HTML. */
export const CodeViewer: Component<{ sources: readonly SourceFile[] }> = (
  props
) => {
  const [activeName, setActiveName] = createSignal(props.sources[0]?.name);
  const [isCopied, setIsCopied] = createSignal(false);
  const activeSource = () =>
    props.sources.find((source) => source.name === activeName()) ??
    props.sources[0];

  // A plain prop check: reading the `activeName` signal here would not track
  if (props.sources.length === 0) return null;

  const copyActiveSource = async () => {
    await navigator.clipboard.writeText(activeSource().code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), COPY_FEEDBACK_DURATION);
  };

  return (
    <div class="overflow-hidden rounded-xl border border-border bg-card">
      <div class="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5">
        {props.sources.map((source) => (
          <button
            type="button"
            onClick={() => setActiveName(source.name)}
            class={cn(
              'h-7 shrink-0 cursor-pointer rounded-md px-2.5 font-mono text-xs transition-colors',
              source.name === activeSource().name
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
          class="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground"
        >
          {isCopied() ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
      {props.sources.map((source) => (
        <TabPanel isActive={source === activeSource()}>
          <CodeBlock
            code={source.code.trimEnd()}
            language={getLanguageFromFileName(source.name)}
            hasHangingIndent={false}
            class="max-h-128 overflow-auto p-4 leading-5"
          />
        </TabPanel>
      ))}
    </div>
  );
};
