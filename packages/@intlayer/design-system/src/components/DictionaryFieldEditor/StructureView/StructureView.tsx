'use client';

import { Button } from '@components/Button';
import { Container } from '@components/Container';
import { EditableFieldInput } from '@components/EditableField';
import { GripVertical, Plus, Trash2 as Trash } from '@components/Icons';
import {
  useConfiguration,
  useEditedContentActions,
  useFocusUnmergedDictionary,
} from '@editor/index';
import {
  useDragReorder,
  VERTICAL_DROP_ZONE_CLASS_NAME,
} from '@hooks/useDragReorder';
import { camelCaseToSentence } from '@intlayer/config/client';
import {
  getNodeChildren,
  getNodeType,
} from '@intlayer/core/dictionaryManipulator';
import { isSameKeyPath } from '@intlayer/core/utils';
import type { LocalDictionaryId } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import { cn } from '@utils/cn';
import type { ContentNode } from 'intlayer';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getAvailableKey } from '../ContentEditorView/object';
import {
  convertNodeBranches,
  convertNodeType,
  getIsInTranslation,
} from '../ContentGrid/convertNodeType';
import { NodeTypeSelector } from '../NodeTypeSelector';
import { reorderChildNodes } from '../reorderChildNodes';

/** Rebuilds a node, e.g. with another type. */
type NodeConverter = (node: ContentNode) => ContentNode;

type NodeTypeViewProps = {
  dictionaryLocalId: LocalDictionaryId;
  keyPath: KeyPath[];
  section: ContentNode;
  /** Receives the conversion to apply to the node, not its result. */
  onConvertNode: (convertNode: NodeConverter) => void;
};

/** Node types whose children are shown by their first branch. */
const BRANCHED_NODE_TYPES: NodeType[] = [
  NodeTypes.TRANSLATION,
  NodeTypes.CONDITION,
  NodeTypes.GENDER,
  NodeTypes.SELECT,
  NodeTypes.ENUMERATION,
  NodeTypes.PLURAL,
  NodeTypes.ARRAY,
];

const NodeTypeView: FC<NodeTypeViewProps> = ({
  section,
  dictionaryLocalId,
  keyPath,
  onConvertNode,
}) => {
  const internationalization = useConfiguration()?.internationalization;
  const locales = (internationalization?.locales ?? []).map(String);
  const sourceLocale = String(
    internationalization?.defaultLocale ?? locales[0] ?? 'en'
  );
  const nodeType = getNodeType(section);

  const typeSelector = (
    <NodeTypeSelector
      section={section}
      excludedNodeTypes={
        getIsInTranslation(keyPath) ? [NodeTypes.TRANSLATION] : []
      }
      onValueChange={(nextNodeType) =>
        onConvertNode(
          (node) =>
            convertNodeType(node, nextNodeType, { locales, sourceLocale }).node
        )
      }
    />
  );

  if (BRANCHED_NODE_TYPES.includes(nodeType)) {
    const firstKey = Array.isArray(section)
      ? 0
      : Object.keys(
          NodeTypes.getNodeContent(
            section as object,
            nodeType as NodeTypes.ContentNodeType
          ) as object
        )[0];

    return (
      <div className="flex w-full flex-col gap-1">
        {typeSelector}

        <NodeTypeView
          section={getNodeChildren(section)}
          keyPath={[...keyPath, { type: nodeType, key: firstKey } as KeyPath]}
          dictionaryLocalId={dictionaryLocalId}
          // The first branch stands for all of them: each one is converted
          onConvertNode={(convertBranch) =>
            onConvertNode((node) =>
              convertNodeBranches(node, convertBranch, locales)
            )
          }
        />
      </div>
    );
  }

  if (nodeType === NodeTypes.OBJECT) {
    return (
      <>
        {typeSelector}
        <div className="ms-10 mt-6">
          <StructureView
            keyPath={keyPath}
            section={section}
            dictionaryLocalId={dictionaryLocalId}
          />
        </div>
      </>
    );
  }

  return typeSelector;
};

type NodeWrapperProps = {
  sectionKey?: string;
  /** Keys of the parent object, which a renamed key must not overwrite. */
  siblingKeys?: string[];
  dictionaryLocalId: LocalDictionaryId;
  keyPath: KeyPath[];
  section: ContentNode;
};

export const NodeView: FC<NodeWrapperProps> = ({
  sectionKey,
  siblingKeys = [],
  section,
  keyPath,
  dictionaryLocalId,
}) => {
  const { focusedContent, setFocusedContentKeyPath } =
    useFocusUnmergedDictionary();
  const { renameEditedContent, addEditedContent } = useEditedContentActions();

  const { titleInput, deleteButton } = useIntlayer('structure-view');
  const { keyExists, keyRequired } = useIntlayer('content-grid');
  const [renameError, setRenameError] = useState<ReactNode>();

  const handleRenameNodeKey = (fieldName: string) => {
    // A field named `$t` is stored as `$$t`: it must not become a content node
    const keyName = NodeTypes.escapeFieldKey(fieldName.trim());

    if (keyName === '') return setRenameError(keyRequired);
    if (keyName !== sectionKey && siblingKeys.includes(keyName)) {
      return setRenameError(keyExists);
    }

    setRenameError(undefined);

    if (keyName === sectionKey) return;

    renameEditedContent(dictionaryLocalId, keyName, keyPath);
    const prevKeyPath: KeyPath[] = keyPath.slice(0, -1);
    const lastKeyPath: KeyPath = keyPath[keyPath.length - 1]!;
    const newKeyPath: KeyPath[] = [
      ...prevKeyPath,
      { ...lastKeyPath, key: keyName } as KeyPath,
    ];
    setFocusedContentKeyPath(newKeyPath);
  };

  return (
    <Container
      transparency="xl"
      roundedSize="2xl"
      className="w-full min-w-80 gap-2 overflow-auto px-5 py-2"
      border
      borderColor="text"
      background="none"
      aria-selected={isSameKeyPath(keyPath, focusedContent?.keyPath ?? [])}
      onClick={() => setFocusedContentKeyPath(keyPath)}
    >
      <div className="flex w-full flex-col items-start justify-between gap-3">
        {typeof sectionKey === 'string' && (
          <div className="w-full">
            <div className="flex w-full items-center justify-between gap-10">
              <EditableFieldInput
                name="key"
                aria-label="Key"
                placeholder={titleInput.placeholder.value}
                defaultValue={NodeTypes.unescapeFieldKey(sectionKey)}
                onSave={(value) => handleRenameNodeKey(value)}
                variant="invisible"
              />
              <Button
                label={deleteButton.label.value}
                variant="hoverable"
                size="icon-sm"
                color="text"
                className="translate-x-2"
                Icon={Trash}
                onClick={() => {
                  addEditedContent(dictionaryLocalId, undefined, keyPath);

                  const parentKeyPath: KeyPath[] = keyPath.slice(0, -1);
                  setFocusedContentKeyPath(parentKeyPath);
                }}
              />
            </div>

            <span className="ms-3 text-sm text-muted-foreground">
              ( {camelCaseToSentence(NodeTypes.unescapeFieldKey(sectionKey))} )
            </span>
            {renameError && (
              <p role="alert" className="ms-3 text-xs text-error">
                {renameError}
              </p>
            )}
          </div>
        )}
        <NodeTypeView
          keyPath={keyPath}
          dictionaryLocalId={dictionaryLocalId}
          section={section}
          onConvertNode={(convertNode) =>
            addEditedContent(dictionaryLocalId, convertNode(section), keyPath)
          }
        />
      </div>
    </Container>
  );
};

type ObjectViewProps = {
  dictionaryLocalId: LocalDictionaryId;
  keyPath: KeyPath[];
  section: ContentNode;
};

export const ObjectView: FC<ObjectViewProps> = ({
  section,
  keyPath,
  dictionaryLocalId,
}) => {
  const { addNodeButton } = useIntlayer('structure-view');
  const { reorderField } = useIntlayer('content-grid');
  const { setFocusedContentKeyPath } = useFocusUnmergedDictionary();
  const { addEditedContent } = useEditedContentActions();
  const { getDragHandleProps, getDropZoneProps } = useDragReorder({
    itemIds: section && typeof section === 'object' ? Object.keys(section) : [],
    orientation: 'vertical',
    title: reorderField.value,
    onMove: (sourceKey, targetKey) =>
      addEditedContent(
        dictionaryLocalId,
        reorderChildNodes(section, sourceKey, targetKey),
        keyPath
      ),
  });

  if (!section || typeof section !== 'object') {
    return <div>Not an object</div>;
  }

  return (
    <div className="flex flex-col gap-2 overflow-y-auto">
      <ul className="me-auto flex flex-col gap-4">
        {Object.keys(section).map((key) => (
          <li
            key={`${JSON.stringify(keyPath)}-object-${key}`}
            {...getDropZoneProps(key)}
            className={cn(
              'group/reorder flex w-full items-start gap-1 rounded-lg',
              VERTICAL_DROP_ZONE_CLASS_NAME
            )}
          >
            <Button
              {...getDragHandleProps(key)}
              label={reorderField.value}
              Icon={GripVertical}
              iconClassName="size-3.5"
              variant="none"
              color="neutral"
              size="custom"
              roundedSize="sm"
              className="mt-2 cursor-grab p-0.5 opacity-40 transition-opacity group-hover/reorder:opacity-100 hover:bg-text/10 focus-visible:opacity-100 active:cursor-grabbing data-[dragging=true]:opacity-40"
            />
            <NodeView
              sectionKey={key}
              siblingKeys={Object.keys(section)}
              section={section?.[key as keyof typeof section]}
              keyPath={[...keyPath, { type: NodeTypes.OBJECT, key }]}
              dictionaryLocalId={dictionaryLocalId}
            />
          </li>
        ))}
      </ul>
      <Button
        label={addNodeButton.label.value}
        variant="hoverable"
        size="md"
        color="text"
        Icon={Plus}
        className="flex-1"
        onClick={() => {
          const newKey = getAvailableKey(section, 'newKey');
          const newKeyPath = [
            ...keyPath,
            { type: NodeTypes.OBJECT, key: newKey },
          ] as KeyPath[];
          addEditedContent(dictionaryLocalId, '', newKeyPath);
          setFocusedContentKeyPath(newKeyPath);
        }}
      >
        {addNodeButton.text}
      </Button>
    </div>
  );
};

type StructureViewProps = {
  dictionaryLocalId: LocalDictionaryId;
  keyPath: KeyPath[];
  section: ContentNode;
};

export const StructureView: FC<StructureViewProps> = ({
  section,
  keyPath,
  dictionaryLocalId,
}) => {
  if (
    !section ||
    typeof section !== 'object' ||
    NodeTypes.isContentNode(section)
  ) {
    return (
      <NodeView
        sectionKey="content"
        section={section}
        keyPath={keyPath}
        dictionaryLocalId={dictionaryLocalId}
      />
    );
  }

  return (
    <ObjectView
      section={section}
      keyPath={keyPath}
      dictionaryLocalId={dictionaryLocalId}
    />
  );
};
