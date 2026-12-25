import type { FC } from 'react';

const PLACEHOLDER_PATTERN = /(\{\{[^{}]*\}\})/;

/** Text with its `{{variables}}` set apart from the words to translate. */
export const HighlightedInsertions: FC<{ text: string }> = ({ text }) =>
  text.split(PLACEHOLDER_PATTERN).map((part, index) =>
    PLACEHOLDER_PATTERN.test(part) ? (
      <bdi
        // oxlint-disable-next-line react/no-array-index-key -- parts are positional
        key={index}
        dir="ltr"
        className="rounded-sm bg-text/10 px-1 font-mono text-xs"
      >
        {part}
      </bdi>
    ) : (
      part
    )
  );
