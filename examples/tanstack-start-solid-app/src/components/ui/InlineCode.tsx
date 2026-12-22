import { type Component } from 'solid-js';
import { CodeBlock } from './CodeBlock';
import type { CodeLanguage } from './highlighter';

const INLINE_CODE_CLASS_NAME =
  'rounded-md bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.85em]';

type InlineCodeProps = {
  children: string;
  /** Highlights the code with Shiki. Leave out for a file name or a URL. */
  language?: CodeLanguage;
};

/** Inline code: a command, a file name or a URL. */
export const InlineCode: Component<InlineCodeProps> = (props) =>
  props.language ? (
    <CodeBlock
      inline
      code={props.children}
      language={props.language}
      class={INLINE_CODE_CLASS_NAME}
    />
  ) : (
    <code dir="ltr" class={INLINE_CODE_CLASS_NAME}>
      {props.children}
    </code>
  );
