import { camelCaseToSentence } from '@intlayer/config/client';
import { getContentNodeByKeyPath } from '@intlayer/core/dictionaryManipulator';
import { isSameKeyPath } from '@intlayer/core/utils';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import { type FC, memo, useMemo } from 'react';
import { getNodePreview } from '../getNodePreview';
import { ItemLayout } from '../ItemLayout';
import { NodeWrapper, type NodeWrapperProps, traceKeys } from './index';

type NestedObjectWrapperProps = Omit<NodeWrapperProps, 'section'> & {
  section: Record<string, ContentNode>;
};

export const NestedObjectWrapper: FC<NestedObjectWrapperProps> = memo(
  (props) => {
    const {
      keyPath,
      section,
      focusedKeyPath = [],
      onFocusKeyPath,
      editedContent,
      locale,
    } = props;

    const sectionKeys = useMemo(
      () =>
        Object.keys(section ?? {}).filter((key) => !traceKeys.includes(key)),
      [section]
    );

    return sectionKeys.map((key) => {
      const newKeyPathEl: KeyPath = { key, type: NodeTypes.OBJECT };
      const newKeyPath: KeyPath[] = [...keyPath, newKeyPathEl];

      const isSelected = isSameKeyPath(newKeyPath, focusedKeyPath);

      return (
        <ItemLayout
          level={keyPath.length}
          key={key}
          title={camelCaseToSentence(key)}
          // Closed, the field still tells what it says
          description={
            isSelected
              ? ''
              : getNodePreview(
                  getContentNodeByKeyPath(editedContent, newKeyPath) ??
                    section[key],
                  String(locale)
                )
          }
          isSelected={isSelected}
          onClick={(e) => {
            e.stopPropagation();

            if (isSelected) {
              onFocusKeyPath([]);
            } else {
              onFocusKeyPath(newKeyPath);
            }
          }}
        >
          <NodeWrapper {...props} keyPath={newKeyPath} section={section[key]} />
        </ItemLayout>
      );
    });
  }
);
