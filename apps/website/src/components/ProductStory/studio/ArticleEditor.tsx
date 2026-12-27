import { Armchair } from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { type ArticleBlock, parseArticle } from './parseArticle';
import { TextCaret } from './TextCaret';

const BLOCK_CLASS_NAMES: Record<ArticleBlock['type'], string> = {
  heading: 'text-xl font-medium leading-tight md:text-2xl',
  paragraph: 'text-muted-foreground',
  item: 'ms-4 list-item list-disc text-muted-foreground',
  image:
    'flex h-24 items-center justify-center rounded-xl bg-text/5 text-muted-foreground md:h-44',
};

type ArticleEditorProps = {
  /** Markdown typed so far. */
  source: string;
  onChange: (source: string) => void;
};

/** Article written in Markdown, beside its rendered version. */
export const ArticleEditor: FC<ArticleEditorProps> = ({ source, onChange }) => {
  const { articleLabel } = useIntlayer('studio-story-ui');

  return (
    <div className="grid min-h-0 flex-1 grid-cols-2">
      <div
        dir="auto"
        className="group/article relative overflow-hidden border-e border-neutral/20 font-mono text-xs leading-5 wrap-break-word whitespace-pre-wrap md:leading-6"
      >
        <textarea
          aria-label={articleLabel.value}
          value={source}
          onChange={({ target }) => onChange(target.value)}
          spellCheck={false}
          className="absolute inset-0 size-full resize-none overflow-hidden bg-transparent p-4 outline-none select-text max-md:hidden md:p-6"
        />
        <div
          aria-hidden
          className="p-4 group-focus-within/article:hidden md:pointer-events-none md:p-6"
        >
          <span className="md:invisible">{source}</span>
          <TextCaret />
        </div>
      </div>
      <div className="flex flex-col gap-3 overflow-hidden p-4 md:gap-4 md:p-6">
        {parseArticle(source).map((block, blockIndex) => (
          <div
            // oxlint-disable-next-line react/no-array-index-key -- blocks are only appended or edited in place
            key={blockIndex}
            dir="auto"
            className={BLOCK_CLASS_NAMES[block.type]}
          >
            {block.type === 'image' ? (
              <Armchair className="size-14 stroke-1 md:size-24" />
            ) : (
              block.text
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
