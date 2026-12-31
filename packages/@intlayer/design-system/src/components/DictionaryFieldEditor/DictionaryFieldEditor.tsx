'use client';

import { useGetDictionaries } from '@api/index';
import { CopyToClipboard } from '@components/CopyToClipboard';
import {
  ArrowLeft,
  Braces,
  FileText,
  Info,
  LayoutGrid,
  ListTree,
  Shapes,
} from '@components/Icons';
import { useModalContext } from '@components/Modal';
import {
  useConfiguration,
  useDictionariesRecordActions,
  useEditedContent,
  useFocusUnmergedDictionary,
} from '@editor/index';
import { usePersistedStore } from '@hooks/usePersistedStore';
import { useSyncedState } from '@hooks/useSyncedState';
import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';
import { cn } from '@utils/cn';
import { type FC, type ReactNode, useEffect, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { preloadMonaco } from '../IDE/MonacoCode';
import { LocaleSwitcherContentProvider } from '../LocaleSwitcherContentDropDown';
import { ScrollFade } from '../ScrollFade';
import { ViewSwitch, type ViewSwitchOption } from '../SwitchSelector';
import { TabSelector } from '../TabSelector';
import { ContentGrid } from './ContentGrid/ContentGrid';
import { ContentGridProvider } from './ContentGrid/ContentGridContext';
import { getIsMarkdownDocument } from './ContentGrid/flattenContentRows';
import { MarkdownDocument } from './ContentGrid/MarkdownDocument';
import { useIsNarrowContainer } from './ContentGrid/useIsNarrowContainer';
import {
  FULL_DICTIONARY_ACCESS,
  getAreSharedValuesLocked,
} from './dictionaryAccess';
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
import { useDictionaryAccess } from './useDictionaryAccess';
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
  /** Called with the dictionary as saved. */
  onSave?: (savedDictionary: Dictionary) => void;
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
  lockedLocales: lockedLocalesProp,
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
  const isInModal = useModalContext() !== null;

  const sessionAccess = useDictionaryAccess();
  // A local file can be written whatever the role in the Studio
  const access = mode.includes('local')
    ? FULL_DICTIONARY_ACCESS
    : sessionAccess;
  const isTranslationsOnly = access.write === 'translations';
  const lockedLocales = useMemo(
    () => [...access.lockedLocales, ...(lockedLocalesProp ?? [])],
    [access, lockedLocalesProp]
  );

  const [storedTab, setStoredTab] = usePersistedStore<DictionaryEditorTab>(
    TAB_STORAGE_KEY,
    'content'
  );
  /**
   * Metadata are edited in the details tab, which only exists with the CMS:
   * local mode has a metadata tab instead.
   */
  const secondaryTab: DictionaryEditorTab = isRemote ? 'details' : 'metadata';
  const activeTab: DictionaryEditorTab =
    (tabProp ?? storedTab) === 'content' ? 'content' : secondaryTab;

  const selectTab = (tab: DictionaryEditorTab) => {
    onTabChange?.(tab);
    setStoredTab(tab);
  };

  // Sibling selection (collection item / variant) applies to every view
  // and follows the prop: after a save the query hands back fresh content
  const [activeDictionary, setActiveDictionary] = useSyncedState<Dictionary>(
    dictionary,
    dictionary
  );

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
  const defaultView: DictionaryEditorView = isMarkdownDocument
    ? 'document'
    : 'grid';
  const selectedView =
    viewProp ?? documentViewOverride ?? rememberedView ?? defaultView;
  // The other views edit the structure
  const activeView: DictionaryEditorView =
    isTranslationsOnly && selectedView !== 'grid' ? defaultView : selectedView;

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

  const viewOptions: ViewSwitchOption<DictionaryEditorView>[] = [
    ...(isMarkdownDocument
      ? [
          {
            label: documentView.value,
            value: 'document' as const,
            Icon: FileText,
          },
        ]
      : []),
    { label: gridView.value, value: 'grid', Icon: LayoutGrid },
    ...(isTranslationsOnly
      ? []
      : [
          { label: treeView.value, value: 'tree' as const, Icon: ListTree },
          {
            label: structureView.value,
            value: 'structure' as const,
            Icon: Shapes,
          },
          {
            label: jsonView.value,
            value: 'json' as const,
            Icon: Braces,
            onPointerEnter: preloadMonaco,
            onFocus: preloadMonaco,
          },
        ]),
  ];

  const tabClassName =
    'flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-3 py-3 font-medium text-sm transition-colors focus-visible:outline-2 focus-visible:outline-text/40';

  return (
    <LocaleSwitcherContentProvider
      availableLocales={config?.internationalization?.locales ?? []}
    >
      <ContentGridProvider
        dictionary={activeDictionary}
        lockedLocales={lockedLocales}
        areSharedValuesLocked={getAreSharedValuesLocked(
          access,
          activeDictionary
        )}
        isStructureEditable={!isTranslationsOnly}
      >
        <UnsavedChangesGuard dictionary={activeDictionary} />
        <div
          ref={containerRef}
          className={cn(
            'relative flex h-full min-h-0 w-full flex-1 flex-col md:overflow-hidden',
            // Painted by the sticky parts of the grid
            isInModal
              ? '[--grid-surface:var(--color-card)]'
              : '[--grid-surface:var(--color-background)]'
          )}
        >
          <DictionarySiblingSwitcher
            className="m-4 shrink-0"
            dictionaryKey={dictionary.key}
            siblings={siblings}
            selectedItem={activeSelection.item}
            selectedVariant={activeSelection.variant}
            onSelect={selectSibling}
            isCompact={isNarrow}
          />

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {/* Sections on the start side, ways to show the content on the end */}
            <div className="flex shrink-0 flex-wrap items-center gap-x-4 border-b border-neutral/20 px-4">
              {showReturnButton && (
                <Button
                  onClick={onClickDictionaryList}
                  variant="hoverable"
                  color="text"
                  size="icon-md"
                  Icon={ArrowLeft}
                  label={returnToDictionaryList.label.value}
                  title={returnToDictionaryList.text.value}
                />
              )}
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
                    <FileText className="size-4 shrink-0" aria-hidden />
                    <span>{contentTab}</span>
                  </button>,
                  <button
                    key={secondaryTab}
                    className={tabClassName}
                    data-active={activeTab === secondaryTab}
                    onClick={() => selectTab(secondaryTab)}
                    type="button"
                  >
                    <Info className="size-4 shrink-0" aria-hidden />
                    <span>{isRemote ? detailsTab : metadataTab}</span>
                  </button>,
                ]}
                hoverable
                indicator="underline"
                color="text"
                className="h-auto w-auto"
              />

              <div className="ms-auto flex max-w-full min-w-0 flex-wrap items-center justify-end gap-2 py-1">
                {activeTab === 'content' && viewOptions.length > 1 && (
                  <ScrollFade orientation="horizontal">
                    <ViewSwitch
                      label={viewSwitcherLabel.value}
                      options={viewOptions}
                      value={activeView}
                      onChange={selectView}
                    />
                  </ScrollFade>
                )}

                {activeTab === 'details' && activeDictionary.id && (
                  <CopyToClipboard
                    text={activeDictionary.id}
                    className="text-xs text-neutral"
                    size={9}
                  >
                    <span dir="ltr">{activeDictionary.id}</span>
                  </CopyToClipboard>
                )}

                {rightContent}
              </div>
            </div>

            {/* Tab content — only the active panel is mounted */}
            <ScrollFade
              className={cn(
                'min-h-0 flex-1 p-4',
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
                {activeTab === 'details' && (
                  // Read-only for whoever only writes translations
                  <fieldset
                    disabled={isTranslationsOnly}
                    className="m-0 min-w-0 border-0 p-0"
                  >
                    <DictionaryDetailsForm
                      dictionary={activeDictionary}
                      mode={mode}
                      onSelectSibling={activateSibling}
                      siblings={siblings}
                      onOpenDictionary={onOpenDictionary}
                      onOpenTag={onOpenTag}
                    />
                  </fieldset>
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

          <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-t border-neutral/20 px-4 py-3">
            <SaveForm
              dictionary={activeDictionary}
              mode={mode}
              className="min-w-0 flex-1"
              onDelete={() => {
                setFocusedContent(null);
                onDelete?.();
              }}
              onSave={onSave}
            />
          </div>
        </div>
      </ContentGridProvider>
    </LocaleSwitcherContentProvider>
  );
};
