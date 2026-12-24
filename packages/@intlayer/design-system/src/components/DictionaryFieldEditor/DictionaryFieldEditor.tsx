'use client';

import { useGetDictionaries } from '@api/index';
import { Container } from '@components/Container';
import { CopyToClipboard } from '@components/CopyToClipboard';
import {
  useConfiguration,
  useDictionariesRecordActions,
  useEditedContent,
  useFocusUnmergedDictionary,
} from '@editor/index';
import { usePersistedStore } from '@hooks/usePersistedStore';
import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';
import { cn } from '@utils/cn';
import { ArrowLeft } from 'lucide-react';
import { type FC, type ReactNode, useEffect, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { preloadMonaco } from '../IDE/MonacoCode';
import { LocaleSwitcherContentProvider } from '../LocaleSwitcherContentDropDown';
import { ScrollFade } from '../ScrollFade';
import { TabSelector } from '../TabSelector';
import { ContentGrid } from './ContentGrid/ContentGrid';
import { ContentGridProvider } from './ContentGrid/ContentGridContext';
import { getIsMarkdownDocument } from './ContentGrid/flattenContentRows';
import { MarkdownDocument } from './ContentGrid/MarkdownDocument';
import { useIsNarrowContainer } from './ContentGrid/useIsNarrowContainer';
import { DictionaryDetailsForm } from './DictionaryDetails/DictionaryDetailsForm';
import { DictionaryMetadataForm } from './DictionaryMetadata/DictionaryMetadataForm';
import { JSONEditor } from './JSONEditor';
import { NodeEditor } from './NodeEditor';
import { isDictionaryEdited } from './SaveForm/dictionaryEdits';
import { SaveForm } from './SaveForm/SaveForm';
import { DictionarySiblingSwitcher } from './SiblingSwitcher/DictionarySiblingSwitcher';
import {
  findSiblingForSelection,
  getBaseSibling,
  getSelectionOfSibling,
  isSameDictionary,
  type SiblingSelection,
} from './SiblingSwitcher/siblingSelection';
import { StructureEditor } from './StructureEditor';
import { useUnsavedChangesGuard } from './useUnsavedChangesGuard';

/** Ways to look at the content of a dictionary. */
export type DictionaryEditorView =
  | 'document'
  | 'grid'
  | 'tree'
  | 'structure'
  | 'json';

export type DictionaryEditorTab = 'content' | 'metadata' | 'details';

export const TAB_STORAGE_KEY = 'intlayer:dictionary-editor:tab';
export const VIEW_STORAGE_KEY = 'intlayer:dictionary-editor:view';

const STORABLE_VIEWS: DictionaryEditorView[] = [
  'grid',
  'tree',
  'structure',
  'json',
];

/**
 * Prompts before unload while the dictionary has unsaved changes: values,
 * but also types, order, metadata and details, which no grid cell shows.
 */
const UnsavedChangesGuard: FC<{ dictionary: Dictionary }> = ({
  dictionary,
}) => {
  const { editedContent } = useEditedContent();
  const editedDictionary =
    editedContent?.[dictionary.localId as LocalDictionaryId];
  const hasUnsavedChanges = useMemo(
    () => isDictionaryEdited(editedDictionary, dictionary),
    [editedDictionary, dictionary]
  );

  useUnsavedChangesGuard(hasUnsavedChanges);

  return null;
};

export type DictionaryFieldEditorProps = {
  dictionary: Dictionary;
  onClickDictionaryList?: () => void;
  /** Opens a related dictionary of another key (same tags). */
  onOpenDictionary?: (dictionary: Dictionary) => void;
  /** Opens the page of a tag of the dictionary. */
  onOpenTag?: (tagKey: string) => void;
  onDelete?: () => void;
  onSave?: () => void;
  isDarkMode?: boolean;
  mode: ('local' | 'remote')[];
  showReturnButton?: boolean;
  rightContent?: ReactNode;
  /** Locales the current user cannot edit (per-member restrictions). */
  lockedLocales?: string[];
  /**
   * Dictionaries sharing the key (collection items, variants). Fetched from
   * the CMS when omitted.
   */
  siblings?: Dictionary[];
  tab?: DictionaryEditorTab;
  onTabChange?: (tab: DictionaryEditorTab) => void;
  view?: DictionaryEditorView;
  onViewChange?: (view: DictionaryEditorView) => void;
};

export const DictionaryFieldEditor: FC<DictionaryFieldEditorProps> = ({
  dictionary,
  onClickDictionaryList,
  onOpenDictionary,
  onOpenTag,
  isDarkMode,
  mode,
  onDelete,
  onSave,
  showReturnButton = true,
  rightContent,
  lockedLocales,
  siblings: siblingsProp,
  tab: tabProp,
  onTabChange,
  view: viewProp,
  onViewChange,
}) => {
  const config = useConfiguration();
  const {
    returnToDictionaryList,
    contentTab,
    metadataTab,
    detailsTab,
    viewSwitcherLabel,
    documentView,
    gridView,
    treeView,
    structureView,
    jsonView,
  } = useIntlayer('dictionary-field-editor');
  const { setFocusedContent } = useFocusUnmergedDictionary();
  const { setLocaleDictionary } = useDictionariesRecordActions();
  const { containerRef, isNarrow } = useIsNarrowContainer();
  const isRemote = mode.includes('remote');

  const [storedTab, setStoredTab] = usePersistedStore<DictionaryEditorTab>(
    TAB_STORAGE_KEY,
    'content'
  );
  /** The stored tab, unless it is the CMS-only details tab in local mode. */
  const getStoredTab = (): DictionaryEditorTab => {
    if (storedTab === 'metadata') return 'metadata';
    if (isRemote && storedTab === 'details') return 'details';
    return 'content';
  };
  const activeTab: DictionaryEditorTab = tabProp ?? getStoredTab();

  const selectTab = (tab: DictionaryEditorTab) => {
    onTabChange?.(tab);
    setStoredTab(tab);
  };

  // Sibling selection (collection item / variant) applies to every view
  const [activeDictionary, setActiveDictionary] =
    useState<Dictionary>(dictionary);

  // Follow the prop: after a save the query hands back fresh content
  useEffect(() => {
    setActiveDictionary(dictionary);
  }, [dictionary]);

  const hasQualifier =
    dictionary.item !== undefined || dictionary.variant !== undefined;
  const { data: siblingsResult } = useGetDictionaries(
    { keys: [dictionary.key] },
    {
      enabled:
        !siblingsProp && Boolean(dictionary.key) && (isRemote || hasQualifier),
    }
  );
  const siblings = useMemo<Dictionary[]>(
    () =>
      siblingsProp ?? ((siblingsResult?.data ?? []) as unknown as Dictionary[]),
    [siblingsProp, siblingsResult]
  );

  const activeSelection = getSelectionOfSibling(activeDictionary);

  /** Switches every view to the given sibling dictionary. */
  const activateSibling = (target: Dictionary | undefined) => {
    if (!target || isSameDictionary(target, activeDictionary)) return;

    setActiveDictionary(target);
    setFocusedContent({
      dictionaryKey: target.key,
      dictionaryLocalId: target.localId,
      keyPath: [],
    });
    setLocaleDictionary(target);
  };

  /** Switches every view to the sibling at the selected coordinates. */
  const selectSibling = (selection: SiblingSelection) =>
    activateSibling(
      selection.item === null && selection.variant === null
        ? (getBaseSibling(siblings) ?? dictionary)
        : findSiblingForSelection(siblings, selection)
    );

  const isMarkdownDocument = getIsMarkdownDocument(activeDictionary.content);
  const [storedView, setStoredView, , clearStoredView] = usePersistedStore<
    DictionaryEditorView | undefined
  >(VIEW_STORAGE_KEY, undefined);
  // The document view is chosen by the dictionary itself, never remembered
  const rememberedView = STORABLE_VIEWS.find((view) => view === storedView);
  const [documentViewOverride, setDocumentViewOverride] =
    useState<DictionaryEditorView>();
  const activeView: DictionaryEditorView =
    viewProp ??
    documentViewOverride ??
    rememberedView ??
    (isMarkdownDocument ? 'document' : 'grid');

  useEffect(() => {
    setFocusedContent((prev) => {
      if (
        prev?.dictionaryKey === dictionary.key &&
        prev?.dictionaryLocalId === dictionary.localId
      ) {
        return prev;
      }
      return {
        ...(prev ?? {}),
        dictionaryKey: dictionary.key,
        dictionaryLocalId: dictionary.localId,
      };
    });
    setLocaleDictionary(dictionary);
  }, [dictionary.key, dictionary.localId]);

  const selectView = (view: DictionaryEditorView) => {
    onViewChange?.(view);
    if (view === 'document') {
      setDocumentViewOverride('document');
      clearStoredView();
    } else {
      setDocumentViewOverride(undefined);
      setStoredView(view);
    }
  };

  const viewChoices: { content: string; value: DictionaryEditorView }[] = [
    ...(isMarkdownDocument
      ? [{ content: documentView.value, value: 'document' as const }]
      : []),
    { content: gridView.value, value: 'grid' },
    { content: treeView.value, value: 'tree' },
    { content: structureView.value, value: 'structure' },
    { content: jsonView.value, value: 'json' },
  ];

  const tabClassName =
    'cursor-pointer whitespace-nowrap rounded-md px-4 py-1 font-medium text-sm transition-colors focus:outline-none';

  return (
    <LocaleSwitcherContentProvider
      availableLocales={config?.internationalization?.locales ?? []}
    >
      <ContentGridProvider
        dictionary={activeDictionary}
        lockedLocales={lockedLocales}
      >
        <UnsavedChangesGuard dictionary={activeDictionary} />
        <div
          ref={containerRef}
          className="relative flex h-full min-h-0 w-full flex-1 flex-col md:overflow-hidden"
        >
          {showReturnButton && (
            <Button
              onClick={onClickDictionaryList}
              variant="hoverable"
              className="z-10 ms-5 me-auto mb-6 shrink-0"
              color="text"
              Icon={ArrowLeft}
              label={returnToDictionaryList.label.value}
            >
              {returnToDictionaryList.text}
            </Button>
          )}

          <DictionarySiblingSwitcher
            className="mx-9 mb-3 shrink-0"
            dictionaryKey={dictionary.key}
            siblings={siblings}
            selectedItem={activeSelection.item}
            selectedVariant={activeSelection.variant}
            onSelect={selectSibling}
            isCompact={isNarrow}
          />

          <div className="mb-22 flex min-h-0 flex-1 flex-col overflow-hidden">
            {/* Tab headers */}
            <div className="sticky top-0 z-10 flex shrink-0 flex-wrap items-center gap-x-16 gap-y-3 rounded-xl bg-background/20 p-3 pb-4">
              <TabSelector
                selectedChoice={activeTab}
                tabs={[
                  <button
                    key="content"
                    className={tabClassName}
                    data-active={activeTab === 'content'}
                    onClick={() => selectTab('content')}
                    type="button"
                  >
                    {contentTab}
                  </button>,
                  <button
                    key="metadata"
                    className={tabClassName}
                    data-active={activeTab === 'metadata'}
                    onClick={() => selectTab('metadata')}
                    type="button"
                  >
                    {metadataTab}
                  </button>,
                  ...(isRemote
                    ? [
                        <button
                          key="details"
                          className={tabClassName}
                          data-active={activeTab === 'details'}
                          onClick={() => selectTab('details')}
                          type="button"
                        >
                          {detailsTab}
                        </button>,
                      ]
                    : []),
                ]}
                hoverable
                color="text"
                className="w-auto"
              />

              {activeTab === 'content' && (
                <ScrollFade
                  orientation="horizontal"
                  title={viewSwitcherLabel.value}
                >
                  <TabSelector
                    selectedChoice={activeView}
                    tabs={viewChoices.map(({ content: viewLabel, value }) => (
                      <button
                        key={value}
                        className={tabClassName}
                        data-active={activeView === value}
                        onClick={() => selectView(value)}
                        onPointerEnter={
                          value === 'json' ? preloadMonaco : undefined
                        }
                        onFocus={value === 'json' ? preloadMonaco : undefined}
                        type="button"
                      >
                        {viewLabel}
                      </button>
                    ))}
                    hoverable
                    color="text"
                    className="w-auto"
                  />
                </ScrollFade>
              )}

              <div className="ms-auto flex items-center justify-end">
                {rightContent}
              </div>
            </div>

            {/* Tab content — only the active panel is mounted */}
            <ScrollFade
              className={cn(
                'min-h-0 flex-1 p-6',
                activeTab === 'content' &&
                  activeView === 'grid' &&
                  'flex min-h-0 flex-col overflow-hidden'
              )}
            >
              <div
                className={cn(
                  'flex w-full min-w-0 flex-col items-stretch gap-6',
                  activeTab === 'content' &&
                    activeView === 'grid' &&
                    'h-full min-h-0 flex-1'
                )}
              >
                {activeTab === 'metadata' && (
                  <DictionaryMetadataForm
                    key={activeDictionary.localId}
                    dictionary={activeDictionary}
                  />
                )}
                {isRemote && activeTab === 'details' && (
                  <DictionaryDetailsForm
                    dictionary={activeDictionary}
                    mode={mode}
                    onSelectSibling={activateSibling}
                    siblings={siblings}
                    onOpenDictionary={onOpenDictionary}
                    onOpenTag={onOpenTag}
                  />
                )}
                {activeTab === 'content' && (
                  <>
                    {activeView === 'document' && <MarkdownDocument />}
                    {activeView === 'grid' && (
                      <ContentGrid dictionary={activeDictionary} />
                    )}
                    {activeView === 'tree' && (
                      <NodeEditor dictionary={activeDictionary} />
                    )}
                    {activeView === 'structure' && (
                      <StructureEditor dictionary={activeDictionary} />
                    )}
                    {activeView === 'json' && (
                      <JSONEditor
                        dictionary={activeDictionary}
                        isDarkMode={isDarkMode}
                      />
                    )}
                  </>
                )}
              </div>
            </ScrollFade>
          </div>

          <div className="absolute bottom-3 z-20 w-full p-2">
            <Container
              color="card"
              roundedSize="2xl"
              padding="sm"
              className="w-full shrink-0 flex-row flex-wrap items-center justify-end gap-x-10 gap-y-2 bg-background/20 md:bottom-0"
            >
              {activeDictionary.id && (
                <CopyToClipboard
                  text={activeDictionary.id}
                  className="font-mono text-sm text-nowrap text-muted-foreground"
                  size={9}
                >
                  {activeDictionary.id}
                </CopyToClipboard>
              )}
              <SaveForm
                dictionary={activeDictionary}
                mode={mode}
                className="flex-1"
                onDelete={() => {
                  setFocusedContent(null);
                  onDelete?.();
                }}
                onSave={onSave}
              />
            </Container>
          </div>
        </div>
      </ContentGridProvider>
    </LocaleSwitcherContentProvider>
  );
};
