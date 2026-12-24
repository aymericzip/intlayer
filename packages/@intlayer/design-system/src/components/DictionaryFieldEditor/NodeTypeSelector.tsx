'use client';

import { getNodeType } from '@intlayer/core/dictionaryManipulator';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import { cn } from '@utils/cn';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Select } from '../Select';
import { formatTypeChain } from './ContentGrid/gridRows';
import { TYPE_CHIP_CLASS_NAME } from './ContentGrid/typeChipClassName';

/** Types offered by the selector, with the key of their label. */
const NODE_TYPE_OPTIONS = [
  { nodeType: NodeTypes.TRANSLATION, labelKey: 'multilingual' },
  { nodeType: NodeTypes.TEXT, labelKey: 'text' },
  { nodeType: NodeTypes.NUMBER, labelKey: 'number' },
  { nodeType: NodeTypes.BOOLEAN, labelKey: 'boolean' },
  { nodeType: NodeTypes.OBJECT, labelKey: 'node' },
  { nodeType: NodeTypes.ARRAY, labelKey: 'array' },
  { nodeType: NodeTypes.ENUMERATION, labelKey: 'enumeration' },
  { nodeType: NodeTypes.PLURAL, labelKey: 'plural' },
  { nodeType: NodeTypes.GENDER, labelKey: 'gender' },
  { nodeType: NodeTypes.SELECT, labelKey: 'select' },
  { nodeType: NodeTypes.INSERTION, labelKey: 'insertion' },
  { nodeType: NodeTypes.MARKDOWN, labelKey: 'markdown' },
  { nodeType: NodeTypes.NESTED, labelKey: 'nest' },
  { nodeType: NodeTypes.CONDITION, labelKey: 'condition' },
  { nodeType: NodeTypes.REACT_NODE, labelKey: 'reactNode' },
  { nodeType: NodeTypes.FILE, labelKey: 'file' },
] as const satisfies { nodeType: NodeType; labelKey: string }[];

type NodeTypeSelectorProps = {
  section: ContentNode;
  /** Types that cannot be used here. The current one is always listed. */
  excludedNodeTypes?: NodeType[];
  onValueChange: (keyType: NodeType) => void;
};

export const NodeTypeSelector: FC<NodeTypeSelectorProps> = ({
  section,
  excludedNodeTypes = [],
  onValueChange,
}) => {
  const currentNodeType = getNodeType(section);
  const options = NODE_TYPE_OPTIONS.filter(
    ({ nodeType }) =>
      nodeType === currentNodeType || !excludedNodeTypes.includes(nodeType)
  );
  const content = useIntlayer('node-type-selector');
  const { typeSearchPlaceholder } = useIntlayer('content-grid');

  return (
    <Select value={currentNodeType} onValueChange={onValueChange}>
      <Select.Trigger>
        <Select.Value placeholder={content.triggerPlaceHolder} />
      </Select.Trigger>
      <Select.Content
        searchPlaceholder={typeSearchPlaceholder.value}
        searchEmptyLabel={content.noMatchingType}
      >
        {options.map(({ nodeType, labelKey }) => (
          <Select.Item
            key={nodeType}
            value={nodeType}
            textValue={content[labelKey].value}
            keywords={[nodeType, formatTypeChain([nodeType])]}
            disabled={nodeType === NodeTypes.REACT_NODE}
          >
            {content[labelKey]}
            {nodeType === NodeTypes.TRANSLATION && (
              <span
                aria-hidden
                dir="ltr"
                className={cn(TYPE_CHIP_CLASS_NAME, 'ms-2')}
              >
                {formatTypeChain([nodeType])}
              </span>
            )}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  );
};
