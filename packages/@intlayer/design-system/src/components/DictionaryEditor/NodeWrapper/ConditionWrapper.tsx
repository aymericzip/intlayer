import type { ConditionContent } from '@intlayer/core/transpiler';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import type { FC } from 'react';
import { NodeWrapper, type NodeWrapperProps } from './index';

type ConditionWrapperProps = Omit<NodeWrapperProps, 'section'> & {
  section: ConditionContent<ContentNode>;
};

export const ConditionWrapper: FC<ConditionWrapperProps> = (props) => {
  const { keyPath, section } = props;

  const cases = NodeTypes.getNodeContent(section, NodeTypes.CONDITION);

  return (
    <div className="ms-2 grid grid-cols-[auto,1fr] gap-2">
      {Object.keys(cases).map((key) => {
        const newKeyPathEl: KeyPath = {
          type: NodeTypes.CONDITION,
          key,
        };
        const newKeyPath: KeyPath[] = [...keyPath, newKeyPathEl];

        const subSection = cases[key as keyof typeof cases]!;

        return (
          <>
            <span className="flex items-center font-bold">{key}</span>
            <NodeWrapper
              {...props}
              key={key}
              keyPath={newKeyPath}
              section={subSection}
            />
          </>
        );
      })}
    </div>
  );
};
