'use client';

import { useEditedContent } from '@editor/index';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { isBranchSegment } from './moveContentNode';
import { NodeView } from './StructureView/StructureView';
import { useContentTreeSortable } from './useContentNodeMove';

type NodeEditorProps = {
  dictionary: Dictionary;
};

export const StructureEditor: FC<NodeEditorProps> = ({ dictionary }) => {
  const { content, localId } = dictionary;

  const { editedContent } = useEditedContent();
  const { sortableRef } = useContentTreeSortable(dictionary, isBranchSegment);
  const initialSection =
    typeof editedContent?.[localId!]?.content === 'undefined'
      ? content
      : editedContent?.[localId!]?.content;

  return (
    <div ref={sortableRef} className="relative">
      <NodeView
        section={initialSection}
        keyPath={[]}
        dictionaryLocalId={localId!}
      />
    </div>
  );
};
