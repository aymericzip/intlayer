import { useEditedContent } from '@editor/index';
import { getContentNodeByKeyPath } from '@intlayer/core/dictionaryManipulator';
import type { FileContent } from '@intlayer/core/transpiler';
import type { LocalDictionaryId } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import type { FC } from 'react';
import { StringWrapper, type StringWrapperProps } from './StringWrapper';

type FileWrapperProps = Omit<StringWrapperProps, 'section'> & {
  section: FileContent;
};

export const FileWrapper: FC<FileWrapperProps> = (props) => {
  const { keyPath, section } = props;
  const { addEditedContent } = useEditedContent();
  const editedContentValue = getContentNodeByKeyPath(
    props.editedContent,
    keyPath
  ) as FileContent | undefined;

  const subSection = NodeTypes.getNodeContent(section, NodeTypes.FILE);
  const content = NodeTypes.getNodeAttribute<string>(section, 'content') ?? '';

  const newKeyPath: KeyPath[] = [
    ...keyPath,
    {
      type: NodeTypes.FILE,
    },
  ];

  return (
    <div className="ms-2 grid grid-cols-[auto,1fr] gap-2">
      <span className="text-sm text-neutral">{subSection} </span>
      <StringWrapper
        {...props}
        keyPath={newKeyPath}
        section={content}
        editedContentValue={
          editedContentValue
            ? NodeTypes.getNodeAttribute<string>(editedContentValue, 'content')
            : undefined
        }
        onContentChange={(content) => {
          addEditedContent(
            props.dictionary.localId as LocalDictionaryId,
            {
              ...section,
              [NodeTypes.getNodeAttributeKey('content')]: content.newValue,
            } as FileContent,
            keyPath
          );
        }}
      />
    </div>
  );
};
