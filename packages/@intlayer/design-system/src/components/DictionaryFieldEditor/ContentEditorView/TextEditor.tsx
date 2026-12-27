'use client';

import { useAuditContentDeclarationField } from '@api/index';
import { Accordion } from '@components/Accordion';
import { Button } from '@components/Button';
import { Container } from '@components/Container';
import {
  ContentEditorInput as ContentEditorInputBase,
  type ContentEditorInputProps as ContentEditorInputPropsBase,
} from '@components/ContentEditor/ContentEditorInput';
import {
  ContentEditorTextArea as ContentEditorTextAreaBase,
  type ContentEditorTextAreaProps as ContentEditorTextAreaPropsBase,
} from '@components/ContentEditor/ContentEditorTextArea';
import { renameKey } from '@components/DictionaryFieldEditor/ContentEditorView/object';
import { Plus, Trash2 as Trash, WandSparkles } from '@components/Icons';
import type { InputProps } from '@components/Input';
import { Label } from '@components/Label';
import { useLocaleSwitcherContent } from '@components/LocaleSwitcherContentDropDown';
import {
  MarkdownModeView,
  type MarkdownViewMode,
  MarkdownViewModeSelector,
} from '@components/MarkdownField';
import { PopoverHint } from '@components/Popover';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
  type SwitchSelectorProps,
} from '@components/SwitchSelector';
import { useConfiguration, useEditedContent } from '@editor/index';
import { camelCaseToSentence } from '@intlayer/config/client';
import {
  getEmptyNode,
  getNodeType,
} from '@intlayer/core/dictionaryManipulator';
import { getLocaleName } from '@intlayer/core/localization';
import type {
  ConditionContent,
  EnumerationContent,
  FileContent,
  GenderContent,
  HTMLContent,
  InsertionContent,
  MarkdownContent,
  PluralContent,
  SelectContent,
  TranslationContent,
} from '@intlayer/core/transpiler';
import type { ContentNode, Dictionary } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import { type FC, Fragment, memo, type ReactNode, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { getTypedContent } from '../ContentGrid/flattenContentRows';
import { useOptionalContentGrid } from '../ContentGrid/useOptionalContentGrid';
import { EnumKeyInput } from '../EnumKeyInput';
import {
  InsertionScopeProvider,
  InsertionVariables,
} from '../InsertionVariables';
import { parseNumberInput } from '../parseNumberInput';
import { SafeHtmlRenderer } from './SafeHtmlRenderer';
import {
  TranslationColumns,
  useTranslationColumns,
} from './TranslationColumns';

// Renders children only after the accordion is first opened (mount-once pattern).
// Prevents deeply nested sub-trees from mounting on initial render.
type CollapsibleEditorProps = TextEditorProps & { label: string };
const CollapsibleEditor = memo<CollapsibleEditorProps>(
  function CollapsibleEditor({ label, ...editorProps }) {
    const [hasOpened, setHasOpened] = useState(false);
    return (
      <Accordion
        header={label}
        label={label}
        onToggle={(isOpen) => {
          if (isOpen && !hasOpened) setHasOpened(true);
        }}
      >
        {hasOpened ? <TextEditor {...editorProps} /> : null}
      </Accordion>
    );
  }
);

export const traceKeys: string[] = ['filePath', 'id'];

type ContentEditorTextAreaProps = Omit<
  ContentEditorTextAreaPropsBase,
  'onContentChange'
> & {
  keyPath: KeyPath[];
  dictionary: Dictionary;
};

const ContentEditorTextArea: FC<ContentEditorTextAreaProps> = ({
  keyPath,
  dictionary,
  ...props
}) => {
  const { editedContent, addEditedContent } = useEditedContent();
  const { audit, fill } = useIntlayer('navigation-view');
  const configuration = useConfiguration();
  const { mutate: auditContentDeclarationField, isPending: isAuditing } =
    useAuditContentDeclarationField();

  return (
    <ContentEditorTextAreaBase
      variant="default"
      isCommittedOnBlur
      StartActions={InsertionVariables}
      onContentChange={(newValue) =>
        addEditedContent(dictionary.localId!, newValue, keyPath)
      }
      additionalButtons={
        <PopoverHint hint={audit}>
          <Button
            Icon={WandSparkles}
            label={fill.value}
            variant="hoverable"
            color="neutral"
            size="sm"
            roundedSize="md"
            isLoading={isAuditing}
            onClick={() => {
              auditContentDeclarationField(
                {
                  fileContent: JSON.stringify({
                    ...dictionary,
                    ...(editedContent?.[dictionary.localId!] ?? {}),
                  }),
                  keyPath,
                  locales: configuration?.internationalization.locales ?? [],
                  aiOptions: {
                    apiKey: configuration?.ai?.apiKey,
                    model: configuration?.ai?.model,
                    temperature: configuration?.ai?.temperature,
                  },
                },
                {
                  onSuccess: (response) => {
                    if (!response?.data) return;

                    try {
                      const editedContent = response.data.fileContent as string;

                      addEditedContent(
                        dictionary.localId!,
                        editedContent,
                        keyPath
                      );
                    } catch (error) {
                      console.error(error);
                    }
                  },
                }
              );
            }}
          >
            {fill}
          </Button>
        </PopoverHint>
      }
      {...props}
    />
  );
};

type ContentEditorInputProps = Omit<
  ContentEditorInputPropsBase,
  'onContentChange'
> & {
  keyPath: KeyPath[];
  dictionary: Dictionary;
};

const ContentEditorInput: FC<ContentEditorInputProps> = ({
  keyPath,
  dictionary,
  ...props
}) => {
  const { addEditedContent } = useEditedContent();

  /** Saves the value; an input holds strings, so numbers are parsed back. */
  const handleContentChange = (newValue: InputProps['value']) => {
    if (props.type !== 'number') {
      addEditedContent(dictionary.localId!, newValue, keyPath);
      return;
    }

    const parsedValue = parseNumberInput(newValue);

    if (parsedValue === undefined) return;

    addEditedContent(dictionary.localId!, parsedValue, keyPath);
  };

  return (
    <ContentEditorInputBase
      variant="default"
      isCommittedOnBlur
      onContentChange={handleContentChange}
      validate={
        props.type === 'number'
          ? (newValue) => parseNumberInput(newValue) !== undefined
          : undefined
      }
      {...props}
    />
  );
};

const toggleContent = [
  {
    content: 'False',
    value: false,
  },
  {
    content: 'True',
    value: true,
  },
] as SwitchSelectorChoices<boolean>;

type ContentEditorToggleProps = SwitchSelectorProps & {
  dictionary: Dictionary;
  keyPath: KeyPath[];
};

const ContentEditorToggle: FC<ContentEditorToggleProps> = ({
  dictionary,
  keyPath,
  ...props
}) => {
  const { addEditedContent } = useEditedContent();

  return (
    <SwitchSelector
      choices={toggleContent}
      value={true}
      onChange={(value) =>
        addEditedContent(dictionary.localId!, value, keyPath)
      }
      color="text"
      size="sm"
      {...props}
    />
  );
};

export type TextEditorProps = {
  dictionary: Dictionary;
  keyPath: KeyPath[];
  section: ContentNode;
  /**
   * Custom renderer for string leaves. Receives the leaf content and its full
   * key path so the renderer can write edits back to the right location.
   */
  renderSection?: (content: string, keyPath: KeyPath[]) => ReactNode;
  onContentChange?: (newValue: string) => void;
};

const TranslationTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}: TextEditorProps) => {
  const columnsLayout = useTranslationColumns();
  const lockedLocales = useOptionalContentGrid()?.lockedLocales;
  const { lockedTooltip } = useIntlayer('content-grid');
  const { locale, defaultLocale } = useLocale();
  const { selectedLocales } = useLocaleSwitcherContent();

  const content: any = NodeTypes.getNodeContent(
    section as TranslationContent<string>,
    NodeTypes.TRANSLATION
  );

  const renderLocale = (translationKey: string) => {
    const editor = (
      <TextEditorContainer
        section={
          content[translationKey] ?? getEmptyNode(content[defaultLocale])
        }
        keyPath={[
          ...keyPath,
          { type: NodeTypes.TRANSLATION, key: translationKey } as KeyPath,
        ]}
        dictionary={dictionary}
        renderSection={renderSection}
      />
    );

    if (!lockedLocales?.has(translationKey)) return editor;

    return (
      <div className="w-full" title={lockedTooltip.value}>
        <div inert className="opacity-60">
          {editor}
        </div>
      </div>
    );
  };

  if (columnsLayout) {
    return (
      <TranslationColumns
        {...columnsLayout}
        locales={selectedLocales.map(String)}
        renderLocale={renderLocale}
      />
    );
  }

  return (
    <table className="w-full">
      <tbody className="flex w-full flex-col gap-2">
        {selectedLocales.map((translationKey) => {
          const uniqueKey = `${JSON.stringify(keyPath)}-translation-${translationKey}`;
          return (
            <Fragment key={uniqueKey}>
              <tr className="mt-2 w-full p-2 text-xs">
                <td className="flex w-full">
                  {getLocaleName(translationKey, locale)}
                </td>
              </tr>
              <tr className="flex">
                <td className="flex w-full">
                  {renderLocale(String(translationKey))}
                </td>
              </tr>
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
};

const EnumerationTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const { addEditedContent } = useEditedContent();
  const { addNewEnumeration, removeEnumeration } =
    useIntlayer('navigation-view');

  const content = NodeTypes.getNodeContent(
    section as EnumerationContent<string>,
    NodeTypes.ENUMERATION
  );
  const firstKey = Object.keys(content)[0] as keyof typeof content;

  return (
    <div className="flex flex-col gap-2">
      <table className="w-full">
        <tbody className="flex w-full flex-col gap-2">
          {Object.keys(content).map((enumKey) => {
            const childrenKeyPath = [
              ...keyPath,
              { type: NodeTypes.ENUMERATION, key: enumKey },
            ] as KeyPath[];
            const uniqueKey = `${JSON.stringify(keyPath)}-enumeration-${enumKey}`;

            return (
              <Fragment key={uniqueKey}>
                <tr className="mt-2 w-full">
                  <td className="flex w-full">
                    <div className="flex flex-1">
                      <Button
                        label={removeEnumeration.label.value}
                        variant="hoverable"
                        size="sm"
                        color="error"
                        className="ms-auto text-muted-foreground hover:text-error"
                        Icon={Trash}
                        onClick={() =>
                          addEditedContent(
                            dictionary.localId!,
                            undefined,
                            childrenKeyPath
                          )
                        }
                      >
                        {removeEnumeration.text}
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr className="w-full p-2">
                  <td className="flex w-full">
                    <EnumKeyInput
                      value={enumKey}
                      onChange={(value) => {
                        const newValue = NodeTypes.setNodeContent(
                          section as EnumerationContent<string>,
                          NodeTypes.ENUMERATION,
                          renameKey(
                            content,
                            enumKey as keyof typeof content,
                            value
                          )
                        );

                        addEditedContent(
                          dictionary.localId!,
                          newValue,
                          keyPath
                        );
                      }}
                    />
                  </td>
                </tr>
                <tr className="block w-full">
                  <td className="flex w-full">
                    <TextEditor
                      section={
                        content[enumKey as keyof typeof content] ??
                        getEmptyNode(content[firstKey])
                      }
                      keyPath={childrenKeyPath}
                      dictionary={dictionary}
                      renderSection={renderSection}
                    />
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>

      <Button
        label={addNewEnumeration.label.value}
        variant="hoverable"
        color="neutral"
        textAlign="left"
        isFullWidth
        onClick={() =>
          addEditedContent(
            dictionary.localId!,
            getEmptyNode(content[firstKey]) ?? '',
            [...keyPath, { type: NodeTypes.ENUMERATION, key: 'unknown' }],
            false
          )
        }
        Icon={Plus}
        className="m-2"
      >
        {addNewEnumeration.text}
      </Button>
    </div>
  );
};

const SelectTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const { addEditedContent } = useEditedContent();
  const { addNewSelectCase, removeSelectCase } = useIntlayer('navigation-view');

  const content = NodeTypes.getNodeContent(
    section as SelectContent,
    NodeTypes.SELECT
  ) as Record<string, ContentNode>;
  const firstKey = Object.keys(content)[0] ?? '';

  return (
    <div className="flex flex-col gap-2">
      <table className="w-full">
        <tbody className="flex w-full flex-col gap-2">
          {Object.keys(content).map((caseKey) => {
            const childrenKeyPath = [
              ...keyPath,
              { type: NodeTypes.SELECT, key: caseKey },
            ] as KeyPath[];
            const uniqueKey = `${JSON.stringify(keyPath)}-select-${caseKey}`;

            return (
              <Fragment key={uniqueKey}>
                <tr className="mt-2 w-full">
                  <td className="flex w-full">
                    <div className="flex flex-1">
                      <Button
                        label={removeSelectCase.label.value}
                        variant="hoverable"
                        size="sm"
                        color="error"
                        className="ms-auto text-muted-foreground hover:text-error"
                        Icon={Trash}
                        onClick={() =>
                          addEditedContent(
                            dictionary.localId!,
                            undefined,
                            childrenKeyPath
                          )
                        }
                      >
                        {removeSelectCase.text}
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr className="w-full p-2">
                  <td className="flex w-full">
                    {/* Select cases are free-form strings, so the key is edited
                        as plain text rather than through `EnumKeyInput`, which
                        only builds numeric comparators. */}
                    <ContentEditorInputBase
                      aria-label="Edit case"
                      type="text"
                      variant="default"
                      onContentChange={(value) => {
                        const newValue = NodeTypes.setNodeContent(
                          section as SelectContent,
                          NodeTypes.SELECT,
                          renameKey(content, caseKey, String(value))
                        );

                        addEditedContent(
                          dictionary.localId!,
                          newValue as ContentNode,
                          keyPath
                        );
                      }}
                    >
                      {caseKey}
                    </ContentEditorInputBase>
                  </td>
                </tr>
                <tr className="block w-full">
                  <td className="flex w-full">
                    <TextEditor
                      section={
                        content[caseKey] ?? getEmptyNode(content[firstKey])
                      }
                      keyPath={childrenKeyPath}
                      dictionary={dictionary}
                      renderSection={renderSection}
                    />
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>

      <Button
        label={addNewSelectCase.label.value}
        variant="hoverable"
        color="neutral"
        textAlign="left"
        isFullWidth
        onClick={() =>
          addEditedContent(
            dictionary.localId!,
            getEmptyNode(content[firstKey]) ?? '',
            [...keyPath, { type: NodeTypes.SELECT, key: 'newCase' }],
            false
          )
        }
        Icon={Plus}
        className="m-2"
      >
        {addNewSelectCase.text}
      </Button>
    </div>
  );
};

const ConditionTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const content = NodeTypes.getNodeContent(
    section as ConditionContent<string>,
    NodeTypes.CONDITION
  );

  return (
    <table className="w-full">
      <tbody className="flex w-full flex-col gap-2">
        {['true', 'false', 'fallback'].map((condKey) => {
          const uniqueKey = `${JSON.stringify(keyPath)}-condition-${condKey}`;
          return (
            <Fragment key={uniqueKey}>
              <tr className="mt-2 block w-full p-2 text-xs">
                <td className="flex w-full">{String(condKey)}</td>
              </tr>
              <tr className="block w-full">
                <td className="flex w-full">
                  <TextEditorContainer
                    section={
                      content[condKey as keyof typeof content] ??
                      getEmptyNode(content.true)
                    }
                    keyPath={[
                      ...keyPath,
                      {
                        type: NodeTypes.CONDITION,
                        key: condKey,
                      } as KeyPath,
                    ]}
                    dictionary={dictionary}
                    renderSection={renderSection}
                  />
                </td>
              </tr>
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
};

const GenderTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const content = NodeTypes.getNodeContent(
    section as GenderContent<string>,
    NodeTypes.GENDER
  );

  return (
    <table className="w-full">
      <tbody className="flex w-full flex-col gap-2">
        {['male', 'female', 'fallback'].map((condKey) => {
          const uniqueKey = `${JSON.stringify(keyPath)}-gender-${condKey}`;
          return (
            <Fragment key={uniqueKey}>
              <tr className="mt-2 block w-full p-2 text-xs">
                <td className="flex w-full">{String(condKey)}</td>
              </tr>
              <tr className="block w-full">
                <td className="flex w-full">
                  <TextEditorContainer
                    section={
                      content[condKey as keyof typeof content] ??
                      getEmptyNode(content.male)
                    }
                    keyPath={[
                      ...keyPath,
                      {
                        type: NodeTypes.GENDER,
                        key: condKey,
                      } as KeyPath,
                    ]}
                    dictionary={dictionary}
                    renderSection={renderSection}
                  />
                </td>
              </tr>
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
};

const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'];

const PluralTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const content = NodeTypes.getNodeContent(
    section as PluralContent<string>,
    NodeTypes.PLURAL
  );

  return (
    <table className="w-full">
      <tbody className="flex w-full flex-col gap-2">
        {PLURAL_CATEGORIES.map((pluralKey) => {
          const uniqueKey = `${JSON.stringify(keyPath)}-plural-${pluralKey}`;
          return (
            <Fragment key={uniqueKey}>
              <tr className="mt-2 block w-full p-2 text-xs">
                <td className="flex w-full">{pluralKey}</td>
              </tr>
              <tr className="block w-full">
                <td className="flex w-full">
                  <TextEditorContainer
                    section={
                      content[pluralKey as keyof typeof content] ??
                      getEmptyNode(content.other)
                    }
                    keyPath={[
                      ...keyPath,
                      {
                        type: NodeTypes.PLURAL,
                        key: pluralKey,
                      } as KeyPath,
                    ]}
                    dictionary={dictionary}
                    renderSection={renderSection}
                  />
                </td>
              </tr>
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
};

const ArrayTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const { addEditedContent } = useEditedContent();
  const { addNewElement, removeElement } = useIntlayer('navigation-view');

  return (
    <div className="flex flex-col gap-2">
      <table className="w-full">
        <tbody className="flex w-full flex-col gap-2">
          {(section as unknown as ContentNode[]).map((subSection, index) => {
            const uniqueKey = `${JSON.stringify(keyPath)}-array-${index}`;
            return (
              <Fragment key={uniqueKey}>
                <tr className="mt-2 w-full p-2">
                  <td className="flex w-full">
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs">{String(index)}</span>
                      <Button
                        label={removeElement.label.value}
                        variant="hoverable"
                        size="sm"
                        color="error"
                        className="ms-auto text-muted-foreground hover:text-error"
                        onClick={() => {
                          const newKeyPath: KeyPath[] = [
                            ...keyPath,
                            {
                              type: NodeTypes.ARRAY,
                              key: index, // Fixed: Use index instead of length
                            },
                          ];
                          addEditedContent(
                            dictionary.localId!,
                            undefined,
                            newKeyPath
                          );
                        }}
                        Icon={Trash}
                      >
                        {removeElement.text}
                      </Button>
                    </div>
                  </td>
                </tr>

                <tr className="block w-full">
                  <td className="flex w-full">
                    <TextEditorContainer
                      section={
                        subSection ??
                        getEmptyNode((section as unknown as ContentNode[])[0])
                      }
                      keyPath={[
                        ...keyPath,
                        {
                          type: NodeTypes.ARRAY,
                          key: index,
                        },
                      ]}
                      dictionary={dictionary}
                      renderSection={renderSection}
                    />
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
      <Button
        label={addNewElement.label.value}
        variant="hoverable"
        color="neutral"
        textAlign="left"
        isFullWidth
        onClick={() => {
          const newKeyPath: KeyPath[] = [
            ...keyPath,
            {
              type: NodeTypes.ARRAY,
              key: (section as unknown as ContentNode[]).length, // Keeps length for adding new items
            },
          ];
          addEditedContent(
            dictionary.localId!,
            getEmptyNode((section as unknown as ContentNode[])[0]) ?? '',
            newKeyPath,
            false
          );
        }}
        Icon={Plus}
      >
        {addNewElement.text}
      </Button>
    </div>
  );
};

const ObjectTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const typedSection = section as unknown as Record<string, ContentNode>;
  const firstKey = Object.keys(typedSection)[0] as keyof typeof section;

  return (
    <table className="w-full">
      <tbody className="flex flex-col gap-2">
        {Object.keys(typedSection).map((key) => {
          const childKeyPath: KeyPath[] = [
            ...keyPath,
            { type: NodeTypes.OBJECT, key },
          ];
          const subSection =
            typedSection[key as keyof typeof section] ??
            getEmptyNode(typedSection[firstKey]);
          const uniqueKey = `${JSON.stringify(keyPath)}-object-${key}`;
          // Collapse any object/array (typed or plain) — only true primitives render inline.
          // getIsEditableSection can't be used here: it inspects getNodeChildren(), which for
          // translation nodes returns the first locale value (a string), causing translation
          // subtrees to be mistakenly treated as leaves and mounted all at once.
          const isLeaf = subSection === null || typeof subSection !== 'object';

          if (isLeaf) {
            return (
              <Fragment key={uniqueKey}>
                <tr className="mt-2 p-2 text-xs">
                  <td className="flex w-full">{String(key)}</td>
                </tr>
                <tr className="block w-full">
                  <td className="flex w-full">
                    <TextEditor
                      section={subSection}
                      keyPath={childKeyPath}
                      dictionary={dictionary}
                      renderSection={renderSection}
                    />
                  </td>
                </tr>
              </Fragment>
            );
          }

          return (
            <tr
              key={uniqueKey}
              className="block w-full border-t border-neutral/10 py-1"
            >
              <td className="flex w-full">
                <CollapsibleEditor
                  label={camelCaseToSentence(key)}
                  section={subSection}
                  keyPath={childKeyPath}
                  dictionary={dictionary}
                  renderSection={renderSection}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

enum HtmlViewMode {
  Edit,
  Preview,
}

const HtmlTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
}) => {
  const [mode, setMode] = useState(HtmlViewMode.Edit);
  const toggleContent = [
    {
      content: 'Edit',
      value: HtmlViewMode.Edit,
    },
    {
      content: 'Preview',
      value: HtmlViewMode.Preview,
    },
  ] as SwitchSelectorChoices<HtmlViewMode>;
  const childKeyPath: KeyPath[] = [...keyPath, { type: NodeTypes.HTML }];

  const content = NodeTypes.getNodeContent(
    section as HTMLContent<ContentNode>,
    NodeTypes.HTML
  ) as ContentNode;

  return (
    <div className="flex w-full flex-col justify-center gap-3">
      <SwitchSelector
        choices={toggleContent}
        value={mode}
        onChange={setMode}
        shape="squircle"
        size="sm"
        className="ms-auto"
      />

      <TextEditorContainer
        section={content}
        keyPath={childKeyPath}
        dictionary={dictionary}
        renderSection={
          mode === HtmlViewMode.Preview
            ? (rawContent) => <SafeHtmlRenderer rawContent={rawContent} />
            : undefined
        }
      />
    </div>
  );
};

const MarkdownTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
}) => {
  const [mode, setMode] = useState<MarkdownViewMode>('edit');
  const { addEditedContent } = useEditedContent();
  const childKeyPath: KeyPath[] = [...keyPath, { type: NodeTypes.MARKDOWN }];

  const content = (NodeTypes.getNodeContent(
    section as MarkdownContent<ContentNode>,
    NodeTypes.MARKDOWN
  ) ?? '') as ContentNode;

  /**
   * Rendered on every markdown string leaf. When the markdown node wraps
   * another node (e.g. `md(t({ ... }))`), the recursive editor walks the inner
   * structure and calls this renderer once per string leaf, so each
   * locale/branch gets its own surface writing back to its own key path.
   * Raw mode keeps the default text editor of the leaf.
   */
  const renderMarkdownLeaf = (
    leafContent: string,
    leafKeyPath: KeyPath[]
  ): ReactNode => (
    <MarkdownModeView
      mode={mode}
      value={leafContent}
      editorKey={JSON.stringify(leafKeyPath)}
      onChange={(markdown) =>
        addEditedContent(dictionary.localId!, markdown, leafKeyPath)
      }
    />
  );

  return (
    <div className="flex w-full flex-col justify-center gap-3">
      <MarkdownViewModeSelector
        value={mode}
        onChange={setMode}
        className="ms-auto"
      />

      <TextEditorContainer
        section={content}
        keyPath={childKeyPath}
        dictionary={dictionary}
        renderSection={mode === 'raw' ? undefined : renderMarkdownLeaf}
      />
    </div>
  );
};

const InsertionTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  ...props
}) => {
  const childKeyPath: KeyPath[] = [...keyPath, { type: NodeTypes.INSERTION }];

  const content = NodeTypes.getNodeContent(
    section as InsertionContent<ContentNode>,
    NodeTypes.INSERTION
  );

  return (
    <div className="flex w-full flex-col justify-center gap-3">
      <TextEditorContainer
        section={content}
        keyPath={childKeyPath}
        {...props}
      />
    </div>
  );
};

const FileTextEditor: FC<TextEditorProps> = ({
  section,
  keyPath,
  ...props
}) => {
  const childKeyPath: KeyPath[] = [...keyPath, { type: NodeTypes.FILE }];

  const fileUrl = NodeTypes.getNodeContent(
    section as FileContent,
    NodeTypes.FILE
  );
  const content =
    NodeTypes.getNodeAttribute<string>(section as FileContent, 'content') ?? '';

  return (
    <div className="flex w-full flex-col justify-center gap-3">
      <span className="text-sm text-neutral">{fileUrl} </span>
      <TextEditorContainer
        section={content}
        keyPath={childKeyPath}
        {...props}
      />
    </div>
  );
};

const NestedTextEditor: FC<TextEditorProps> = ({
  keyPath,
  dictionary,
  renderSection,
  section,
  ...props
}) => {
  const { addEditedContent } = useEditedContent();

  const nestedNode = section as unknown as NodeTypes.TypedNodeModel<
    typeof NodeTypes.NESTED,
    string,
    { path?: string }
  >;
  const dictionaryKey = NodeTypes.getNodeContent(nestedNode, NodeTypes.NESTED);
  const path = NodeTypes.getNodeAttribute<string>(nestedNode, 'path');

  /** Replaces the whole nested node, so a cleared path drops `$path`. */
  const updateNestedNode = (
    nextDictionaryKey: string,
    nextPath: string | undefined
  ) =>
    addEditedContent(
      dictionary.localId!,
      NodeTypes.formatNodeType(NodeTypes.NESTED, nextDictionaryKey, {
        path: nextPath,
      }) as ContentNode,
      keyPath
    );

  return (
    <div className="flex w-full flex-col gap-4 p-2">
      <Label>Dictionary key</Label>
      <ContentEditorInputBase
        aria-label="Edit field"
        type="text"
        variant="default"
        {...props}
        onContentChange={(newValue) => updateNestedNode(String(newValue), path)}
      >
        {dictionaryKey ?? ''}
      </ContentEditorInputBase>

      <Label>Path (optional)</Label>
      <ContentEditorInputBase
        aria-label="Edit field"
        type="text"
        variant="default"
        {...props}
        onContentChange={(newValue) =>
          updateNestedNode(
            dictionaryKey ?? '',
            newValue !== '' ? String(newValue) : undefined
          )
        }
      >
        {path ?? ''}
      </ContentEditorInputBase>
    </div>
  );
};

const TextEditorNode: FC<TextEditorProps> = ({
  section,
  keyPath,
  dictionary,
  renderSection,
}) => {
  const { tsxNotEditable } = useIntlayer('navigation-view');
  const nodeType = getNodeType(section);

  if (nodeType === NodeTypes.REACT_NODE) {
    return (
      <div className="flex w-full flex-col gap-2">
        <span>(React Node)</span>
        <span className="flex text-xs text-muted-foreground">
          {tsxNotEditable}
        </span>
      </div>
    );
  }

  if (nodeType === NodeTypes.NESTED) {
    return (
      <NestedTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.TRANSLATION) {
    return (
      <TranslationTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.ENUMERATION) {
    return (
      <EnumerationTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.CONDITION) {
    return (
      <ConditionTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.SELECT) {
    return (
      <SelectTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.GENDER) {
    return (
      <GenderTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.PLURAL) {
    return (
      <PluralTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.INSERTION) {
    return (
      <InsertionTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.MARKDOWN) {
    return (
      <MarkdownTextEditor
        dictionary={dictionary}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.HTML) {
    return (
      <HtmlTextEditor
        dictionary={dictionary}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.FILE) {
    return (
      <FileTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.ARRAY) {
    return (
      <ArrayTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.OBJECT) {
    return (
      <ObjectTextEditor
        dictionary={dictionary}
        renderSection={renderSection}
        keyPath={keyPath}
        section={section}
      />
    );
  }

  if (nodeType === NodeTypes.NUMBER) {
    return (
      <div className="w-full">
        <ContentEditorInput
          dictionary={dictionary}
          keyPath={keyPath}
          type="number"
          aria-label="Edit field"
        >
          {section as number}
        </ContentEditorInput>
      </div>
    );
  }

  if (nodeType === NodeTypes.TEXT) {
    return (
      <div className="flex w-full flex-col gap-2">
        {typeof renderSection === 'function' ? (
          <>
            {renderSection(section as string, keyPath)}
            <InsertionVariables text={section as string} />
          </>
        ) : (
          <ContentEditorTextArea
            variant="default"
            aria-label="Edit field"
            keyPath={keyPath}
            dictionary={dictionary}
          >
            {section as string}
          </ContentEditorTextArea>
        )}
      </div>
    );
  }

  if (nodeType === NodeTypes.BOOLEAN) {
    return (
      <div className="w-full">
        <ContentEditorToggle
          dictionary={dictionary}
          keyPath={keyPath}
          value={section as boolean}
        />
      </div>
    );
  }

  return (
    <div className="w-full p-2">
      Error. Format not supported.
      {JSON.stringify(section, null, 2)}
      {JSON.stringify(keyPath, null, 2)}
      NodeType : {nodeType}
    </div>
  );
};

/** Editor of any content node, down to the text of each of its leaves. */
export const TextEditor = memo<TextEditorProps>(function TextEditor(props) {
  return (
    <InsertionScopeProvider section={props.section}>
      <TextEditorNode {...props} />
    </InsertionScopeProvider>
  );
});

/** Frames nodes holding several editors. A single value has its own field. */
export const TextEditorContainer = memo<TextEditorProps>(
  function TextEditorContainer(props) {
    // An insertion only adds variables to the value it holds
    const value =
      getNodeType(props.section) === NodeTypes.INSERTION
        ? getTypedContent(props.section)
        : props.section;

    if (value === null || typeof value !== 'object') {
      return <TextEditor {...props} />;
    }

    return (
      <Container
        border
        background="none"
        className="top-6 flex h-full flex-1 flex-col gap-6 overflow-hidden p-2 md:sticky"
        roundedSize="2xl"
      >
        <TextEditor {...props} />
      </Container>
    );
  }
);
