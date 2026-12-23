import type { FC, ReactNode } from 'react';
import { splitCommands } from './splitCommands';

type InlineCommandsProps = {
  /** Plain text, or the content node of one. */
  children: ReactNode;
};

/** Text of a string or of a content node, `undefined` for other elements. */
const getText = (node: ReactNode): string | undefined => {
  if (typeof node === 'string') return node;
  if (typeof node !== 'object' || node === null || !('value' in node)) {
    return undefined;
  }

  return typeof node.value === 'string' ? node.value : undefined;
};

/** Text whose commands look like the inline code of the documentation. */
export const InlineCommands: FC<InlineCommandsProps> = ({ children }) => {
  const parts = splitCommands(getText(children) ?? '');
  if (!parts.some(({ isCommand }) => isCommand)) return children;

  return parts.map(({ content, isCommand }, index) =>
    isCommand ? (
      <code
        // oxlint-disable-next-line react/no-array-index-key -- A command can appear twice
        key={`${index}-${content}`}
        dir="ltr"
        className="rounded-md border border-neutral/30 bg-card/60 box-decoration-clone px-1.5 py-0.5 font-mono text-[0.875em] leading-[inherit]"
      >
        {content}
      </code>
    ) : (
      content
    )
  );
};
