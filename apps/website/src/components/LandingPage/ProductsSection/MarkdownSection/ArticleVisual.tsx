import { Armchair } from '@intlayer/design-system/icons';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type ArticleBlock,
  parseArticle,
} from '~/components/ProductStory/studio/parseArticle';

type ArticleView = 'source' | 'rendered';

const BLOCK_CLASS_NAMES: Record<ArticleBlock['type'], string> = {
  heading: 'text-xl font-medium leading-tight text-foreground',
  paragraph: 'text-sm text-muted-foreground',
  item: 'ms-4 list-item list-disc text-sm text-muted-foreground',
  image:
    'flex h-24 items-center justify-center rounded-xl bg-text/5 text-muted-foreground',
};

/** Article of the sample shop, as Markdown or as the page it becomes. */
export const ArticleVisual: FC = () => {
  const { viewLabel, sourceView, renderedView } =
    useIntlayer('markdown-section');
  const { articleSource } = useIntlayer('studio-story-ui');
  const [view, setView] = useState<ArticleView>('rendered');

  return (
    <div className="flex h-full min-w-0 flex-col gap-5">
      <SwitchSelector
        size="xs"
        className="self-end"
        aria-label={viewLabel.value}
        value={view}
        onChange={setView}
        choices={[
          { content: sourceView, value: 'source' },
          { content: renderedView, value: 'rendered' },
        ]}
      />
      {view === 'source' ? (
        <p
          dir="auto"
          className="font-mono text-xs leading-6 wrap-break-word whitespace-pre-wrap text-foreground"
        >
          {articleSource.value}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {parseArticle(articleSource.value).map((block) => (
            <div
              key={block.text}
              dir="auto"
              className={BLOCK_CLASS_NAMES[block.type]}
            >
              {block.type === 'image' ? (
                <Armchair aria-hidden className="size-14 stroke-1" />
              ) : (
                block.text
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
