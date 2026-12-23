import type { FunctionComponent } from 'preact';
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
export const InlineCode: FunctionComponent<InlineCodeProps> = ({
  children,
  language,
}) =>
  language ? (
    <CodeBlock
      inline
      code={children}
      language={language}
      className={INLINE_CODE_CLASS_NAME}
    />
  ) : (
    <code dir="ltr" className={INLINE_CODE_CLASS_NAME}>
      {children}
    </code>
  );
