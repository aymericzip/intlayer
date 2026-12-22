import {
  clientEntry,
  Frame,
  type Handle,
  on,
  type RemixNode,
} from 'remix/component';
import type { ThemedToken } from 'shiki/core';
import { toCodeLines } from './codeLines';
import type { CodeLanguage } from './highlighter';

type RendererPlaygroundProps = {
  /** Text of the editor before the first keystroke. */
  initialSource: string;
  language: CodeLanguage;
  /** Accessible name of the editor. */
  label: string;
  /** Localized URL of the fragment that renders the source on the server. */
  outputUrl: string;
};

/** Shared by both layers, so the caret sits exactly on the highlighted text. */
const LAYER_CLASS_NAME =
  'col-start-1 row-start-1 m-0 p-3 font-mono text-xs leading-5 whitespace-pre-wrap wrap-break-word';

/** Waits after the last keystroke before asking the server for the output. */
const RENDER_DELAY = 250;

const renderLines = (source: string, lines: ThemedToken[][] | undefined) =>
  lines
    ? toCodeLines(lines).map(({ startOffset, tokens }) => (
        <span key={startOffset} class="block min-h-[1lh]">
          {tokens.map((token) => (
            <span key={token.offset} class="code-token" style={token.htmlStyle}>
              {token.content}
            </span>
          ))}
        </span>
      ))
    : source;

/**
 * An editor and its output. The editor is a textarea over its Shiki highlight
 * (the textarea text is transparent: only its caret and selection show). The
 * output is a `<Frame>`: the server renders the source with the Intlayer
 * renderer, and the frame swaps it in once the typing stops.
 */
export const RendererPlayground = clientEntry(
  import.meta.url,
  function RendererPlayground(handle: Handle<RendererPlaygroundProps>) {
    let source = handle.props.initialSource;
    let renderedSource = source;
    let highlightedLines: ThemedToken[][] | undefined;
    let tokenize:
      | ((code: string, language: CodeLanguage) => ThemedToken[][] | undefined)
      | undefined;
    let renderTimeout: ReturnType<typeof setTimeout> | undefined;

    // The server and the first browser render show plain text: the grammar
    // loads after hydration, so both renders match
    handle.queueTask(async () => {
      const { loadLanguage, tokenizeCode } = await import('./highlighter');

      await loadLanguage(handle.props.language);
      tokenize = tokenizeCode;
      highlightedLines = tokenize(source, handle.props.language);
      void handle.update();
    });

    handle.signal.addEventListener('abort', () => clearTimeout(renderTimeout));

    const edit = (value: string) => {
      source = value;
      highlightedLines = tokenize?.(source, handle.props.language);
      clearTimeout(renderTimeout);
      renderTimeout = setTimeout(() => {
        renderedSource = source;
        void handle.update();
      }, RENDER_DELAY);
      void handle.update();
    };

    return (): RemixNode => {
      const { label, outputUrl } = handle.props;

      return (
        <div class="grid gap-4 md:grid-cols-2">
          <div class="grid min-h-40 rounded-lg border border-border bg-background transition-colors focus-within:border-accent">
            <pre
              aria-hidden="true"
              dir="ltr"
              class={`${LAYER_CLASS_NAME} pointer-events-none`}
            >
              <code>{renderLines(source, highlightedLines)}</code>
            </pre>
            <textarea
              dir="ltr"
              aria-label={label}
              spellcheck={false}
              value={source}
              mix={on('input', (event) => edit(event.currentTarget.value))}
              class={`${LAYER_CLASS_NAME} resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-accent/25`}
            />
          </div>
          <div class="prose-content min-w-0">
            <Frame
              name={`${handle.props.language}-renderer-output`}
              src={`${outputUrl}?${new URLSearchParams({ source: renderedSource })}`}
            />
          </div>
        </div>
      );
    };
  }
);
