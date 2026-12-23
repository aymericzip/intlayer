import type { FC } from 'react';
import type { IntlayerNode } from 'react-intlayer';
import { DetailPopover } from '../DetailPopover';
import { StoryComparison } from '../StoryComparison';

type ComparisonNode = IntlayerNode<string>;

type ProductComparisonProps = {
  /** Unique on the page. */
  identifier: string;
  content: {
    title: ComparisonNode;
    platform: ComparisonNode;
    intlayer: ComparisonNode;
    others: ComparisonNode;
    learnMore: ComparisonNode;
    details: ComparisonNode;
    rows: readonly {
      key: ComparisonNode;
      topic: ComparisonNode;
      intlayer: ComparisonNode;
      others: ComparisonNode;
      detail: ComparisonNode;
    }[];
  };
  /** Documentation page of each row, by row key. */
  documentationPaths: Record<string, string>;
  /** Row where the other platforms do better. */
  limitationKey: string;
};

/** Intlayer beside other platforms, each point explained in a popover. */
export const ProductComparison: FC<ProductComparisonProps> = ({
  identifier,
  content,
  documentationPaths,
  limitationKey,
}) => {
  const { title, platform, intlayer, others, learnMore, details, rows } =
    content;

  return (
    <StoryComparison
      title={title}
      headers={{ topic: platform, intlayer, others }}
      rows={rows.map((row) => ({
        key: row.key.value,
        topic: row.topic,
        intlayer: row.intlayer,
        others: row.others,
        isLimitation: row.key.value === limitationKey,
        detail: (
          <DetailPopover
            identifier={`${identifier}-${row.key.value}`}
            label={`${details.value}: ${row.topic.value}`}
            title={row.topic}
            description={row.detail}
            link={{
              to: documentationPaths[row.key.value],
              label: learnMore.value,
            }}
          />
        ),
      }))}
    />
  );
};
