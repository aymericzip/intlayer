import type { Handle } from 'remix/component';
import { CodeBlock } from './CodeBlock';
import type { CodeLanguage } from './public/highlighter';

const INLINE_CODE_CLASS_NAME =
  'rounded-md bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.85em]';

type InlineCodeProps = {
  code: string;
  /** Highlights the code with Shiki. Leave out for a file name or a URL. */
  language?: CodeLanguage;
};

/** Inline code: a command, a file name or a URL. */
export const InlineCode = (handle: Handle<InlineCodeProps>) => () =>
  handle.props.language ? (
    <CodeBlock
      inline
      code={handle.props.code}
      language={handle.props.language}
      class={INLINE_CODE_CLASS_NAME}
    />
  ) : (
    <code dir="ltr" class={INLINE_CODE_CLASS_NAME}>
      {handle.props.code}
    </code>
  );
