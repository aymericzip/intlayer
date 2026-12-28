import '@intlayer/design-system/markdown-editor.css';
import { camelCaseToSentence } from '@intlayer/config/client';
import { DEFAULT_LOCALE } from '@intlayer/config/defaultValues';
import {
  getContentNodeByKeyPath,
  getEmptyNode,
} from '@intlayer/core/dictionaryManipulator';
import { getLocaleName } from '@intlayer/core/localization';
import { isSameKeyPath } from '@intlayer/core/utils';
import {
  useFillAllTranslations,
  useInfiniteGetDictionaries,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  type DictionaryAccess,
  getAreSharedValuesLocked,
  KeyPathBreadcrumb,
  TextEditor,
  useDictionaryAccess,
} from '@intlayer/design-system/dictionary-field-editor';
import {
  useConfiguration,
  useDictionariesRecord,
  useEditedContent,
  useFocusUnmergedDictionary,
} from '@intlayer/design-system/editor';
import { usePersistedStore, useSearch } from '@intlayer/design-system/hooks';
import {
  ArrowRight,
  ArrowUp,
  Plus,
  WandSparkles,
} from '@intlayer/design-system/icons';
import { SearchInput } from '@intlayer/design-system/input';
import { KeyboardShortcut } from '@intlayer/design-system/keyboard-shortcut';
import {
  LocaleSwitcherContent,
  LocaleSwitcherContentProvider,
  useLocaleSwitcherContent,
} from '@intlayer/design-system/locale-switcher-content-drop-down';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { useRightDrawer } from '@intlayer/design-system/right-drawer';
import { App_Dashboard_Dictionaries_Path } from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { EmptyState } from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import type {
  ContentNode,
  Dictionary,
  LocalDictionaryId,
} from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  type FC,
  Fragment,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { NoResults } from '#components/EmptyState/NoResults';
import { FilterButton } from '#components/Filters/FilterButton';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import {
  DashboardRightPanelId,
  useDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { useVisualEditorKeys } from '#hooks/useVisualEditorKeys';
import { useDashboardScroll } from '../DashboardScrollContext';
import {
  countDictionaryFilters,
  parseDictionaryFilters,
} from '../DictionaryListDashboard/dictionaryFilters';
import {
  getDictionaryQueryTypes,
  getMatchesFilterTypes,
} from '../DictionaryListDashboard/dictionaryFilterType';
import { EmptyDictionaries } from '../DictionaryListDashboard/EmptyDictionaries';
import { FiltersModal } from '../DictionaryListDashboard/FiltersModal';
import { DictionaryIdentity, DictionaryRowMarker } from './DictionaryIdentity';
import {
  type FlattenedDictionaryNode,
  flattenDictionary,
} from './flattenDictionary';
import { getDictionaryIdInView } from './getDictionaryIdInView';
import { getParentPathStartIndices } from './getParentPathStartIndices';
import { SaveAllButton } from './SaveAllButton';
import {
  TranslateRowList,
  type TranslateRowListHandle,
} from './TranslateRowList';
import { TranslateSkeleton } from './TranslateSkeleton';

type TranslateRowLabelProps = {
  dictionaryKey: string;
  keyPath: KeyPath[];
  isParentPathStart: boolean;
};

/**
 * Row heading: the parent path breadcrumb on the first row of a group only,
 * then the field name, so siblings do not repeat the same long path.
 */
const TranslateRowLabel: FC<TranslateRowLabelProps> = ({
  dictionaryKey,
  keyPath,
  isParentPathStart,
}) => {
  const parentKeyPath = keyPath.slice(0, -1);
  const fieldKey = keyPath[keyPath.length - 1]?.key;

  return (
    <div className="flex shrink-0 flex-col gap-1 pt-2">
      {isParentPathStart && parentKeyPath.length > 0 && (
        <KeyPathBreadcrumb
          showDictionaryKey={false}
          dictionaryKey={dictionaryKey}
          keyPath={parentKeyPath}
          color="neutral"
        />
      )}
      {typeof fieldKey !== 'undefined' && (
        <span className="font-medium text-text">
          {camelCaseToSentence(String(fieldKey))}
        </span>
      )}
    </div>
  );
};

const TranslateRow: FC<{
  /** What the member may write: the rest is shown read-only. */
  access: DictionaryAccess;
  nodes: FlattenedDictionaryNode[];
  isParentPathStart: boolean;
  selectedLocales: LocalesValues[];
  selectedKeyPath: KeyPath[];
  onFocusField: (
    dictionaryKey: string,
    dictionaryLocalId: string | undefined,
    keyPath: KeyPath[]
  ) => void;
}> = ({
  access,
  nodes,
  isParentPathStart,
  selectedLocales,
  selectedKeyPath,
  onFocusField,
}) => {
  const { editedContent, addEditedContent } = useEditedContent();
  const configuration = useConfiguration();
  const defaultLocale =
    configuration?.internationalization?.defaultLocale ?? DEFAULT_LOCALE;
  const { addTranslation } = useIntlayer('translate-dashboard');
  const { lockedTooltip } = useIntlayer('content-grid');

  if (!nodes || nodes.length === 0) {
    return <></>;
  }

  // Assume all nodes have the same keyPath and dictionary.key (by grouping definition)
  // We use the first node for shared metadata like breadcrumbs
  const referenceNode = nodes[0];
  const { dictionary, keyPath, nodeType } = referenceNode;

  if (nodeType === NodeTypes.TRANSLATION) {
    return (
      <div className={cn('px-4', isParentPathStart ? 'pt-4 pb-1' : 'py-1')}>
        <Container
          background="none"
          roundedSize="2xl"
          border
          className={cn(
            'flex w-max min-w-full flex-col items-start gap-2 border-text/0 px-4 py-2 transition-colors duration-300 ease-in-out md:px-8',
            isSameKeyPath(keyPath, selectedKeyPath) && 'border-text/80'
          )}
        >
          <TranslateRowLabel
            dictionaryKey={dictionary.key}
            keyPath={keyPath}
            isParentPathStart={isParentPathStart}
          />
          <div
            style={{
              display: 'inline-grid',
              minWidth: '100%',
              gap: '0.5rem',
              gridTemplateColumns: `repeat(${selectedLocales.length}, minmax(min(28rem, calc(100vw - 4.5rem)), 1fr))`,
            }}
          >
            {nodes.map((node, index) => {
              const { dictionary, content: originalContent } = node;
              const editedDictionaryContent =
                editedContent?.[dictionary.localId!]?.content;
              const content =
                typeof editedDictionaryContent === 'undefined'
                  ? originalContent
                  : getContentNodeByKeyPath(editedDictionaryContent, keyPath);

              const translations = (
                NodeTypes.isNodeOfType(content, NodeTypes.TRANSLATION)
                  ? NodeTypes.getNodeContent(content, NodeTypes.TRANSLATION)
                  : undefined
              ) as Record<string, ContentNode> | undefined;

              return (
                <Fragment key={dictionary.localId || index}>
                  {nodes.length > 1 && (
                    <div
                      className="col-span-full"
                      data-dictionary-id={dictionary.localId}
                    >
                      <DictionaryRowMarker dictionary={dictionary} />
                    </div>
                  )}
                  {selectedLocales.map((locale) => {
                    const translationContent = translations?.[locale];
                    const isLocked = access.lockedLocales.includes(locale);

                    if (typeof translationContent === 'undefined') {
                      return (
                        <div
                          key={locale}
                          className="my-auto flex w-full justify-center"
                          data-dictionary-id={dictionary.localId}
                        >
                          <Button
                            label={addTranslation.value}
                            variant="fade"
                            Icon={Plus}
                            color="neutral"
                            disabled={isLocked}
                            onClick={() => {
                              const contentMap = translations ?? {};
                              const referenceContent =
                                contentMap[defaultLocale] ??
                                contentMap[Object.keys(contentMap)[0]!];

                              const newContent = NodeTypes.formatNodeType(
                                NodeTypes.TRANSLATION,
                                {
                                  ...contentMap,
                                  [locale]: getEmptyNode(referenceContent),
                                }
                              ) as ContentNode;

                              addEditedContent(
                                dictionary.localId!,
                                newContent,
                                keyPath
                              );
                            }}
                          >
                            {addTranslation}
                          </Button>
                        </div>
                      );
                    }

                    return (
                      // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- This div handles focus events bubbling up from nested input elements.
                      <div
                        key={locale}
                        className={cn('w-full', isLocked && 'opacity-60')}
                        data-dictionary-id={dictionary.localId}
                        title={isLocked ? lockedTooltip.value : undefined}
                        onFocus={() =>
                          onFocusField(dictionary.key, dictionary.localId, [
                            ...keyPath,
                            { type: nodeType, key: locale } as any,
                          ])
                        }
                      >
                        <div inert={isLocked}>
                          <TextEditor
                            section={translationContent}
                            keyPath={[
                              ...keyPath,
                              { type: nodeType, key: locale } as any,
                            ]}
                            dictionary={dictionary}
                          />
                        </div>
                      </div>
                    );
                  })}
                </Fragment>
              );
            })}
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className={cn('px-4', isParentPathStart ? 'pt-4 pb-1' : 'py-1')}>
      <Container
        background="none"
        roundedSize="2xl"
        border
        className={cn(
          'flex w-full flex-col items-start gap-2 border-text/0 px-4 py-2 transition-colors duration-300 ease-in-out md:px-8',
          isSameKeyPath(keyPath, selectedKeyPath) && 'border-text/80'
        )}
      >
        <TranslateRowLabel
          dictionaryKey={dictionary.key}
          keyPath={keyPath}
          isParentPathStart={isParentPathStart}
        />
        <div className="flex w-full flex-1 flex-col gap-2">
          {nodes.map((node, index) => {
            const { dictionary, content: originalContent } = node;
            const editedDictionaryContent =
              editedContent?.[dictionary.localId!]?.content;
            const content =
              typeof editedDictionaryContent === 'undefined'
                ? originalContent
                : getContentNodeByKeyPath(editedDictionaryContent, keyPath);
            const isLocked = getAreSharedValuesLocked(access, dictionary);

            return (
              // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- This div handles focus events bubbling up from nested input elements.
              <div
                key={dictionary.localId || index}
                className={cn(isLocked && 'opacity-60')}
                data-dictionary-id={dictionary.localId}
                title={isLocked ? lockedTooltip.value : undefined}
                onFocus={() =>
                  onFocusField(dictionary.key, dictionary.localId, keyPath)
                }
              >
                {nodes.length > 1 && (
                  <div className="mb-1">
                    <DictionaryRowMarker dictionary={dictionary} />
                  </div>
                )}
                <div inert={isLocked}>
                  <TextEditor
                    section={content}
                    keyPath={keyPath}
                    dictionary={dictionary}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
};

/**
 * Indexes the dictionaries loaded so far by `localId`: API pages first, then
 * the locale-only dictionaries the API has not returned yet.
 *
 * @param pages - Infinite-query pages, each holding a `data` array.
 * @param localeOnlyDictionaries - Dictionaries received from the editor only.
 */
const collectLoadedDictionaries = (
  pages: readonly { data?: unknown }[] | undefined,
  localeOnlyDictionaries: readonly Dictionary[]
): Record<string, Dictionary> => {
  const result: Record<string, Dictionary> = {};

  for (const page of pages ?? []) {
    for (const dictionary of (page.data ?? []) as Dictionary[]) {
      if (dictionary.localId) result[dictionary.localId] = dictionary;
    }
  }

  for (const dictionary of localeOnlyDictionaries) {
    if (dictionary.localId && !result[dictionary.localId]) {
      result[dictionary.localId] = dictionary;
    }
  }

  return result;
};

const mergeFlattenedNodes = (nodes: FlattenedDictionaryNode[]) => {
  const groupedMap = new Map<string, FlattenedDictionaryNode[]>();
  const result: FlattenedDictionaryNode[][] = [];

  nodes.forEach((node) => {
    // Group by dictionary Key + KeyPath + NodeType
    const groupKey = JSON.stringify({
      dKey: node.dictionary.key,
      path: node.keyPath,
      type: node.nodeType,
    });

    if (!groupedMap.has(groupKey)) {
      const group: FlattenedDictionaryNode[] = [];
      groupedMap.set(groupKey, group);
      result.push(group);
    }
    groupedMap.get(groupKey)!.push(node);
  });

  return result;
};

const searchParams = {
  search: { type: 'string', fallbackValue: '' },
  type: { type: 'string', fallbackValue: '' },
  location: { type: 'string', fallbackValue: 'none' },
  tags: { type: 'string', fallbackValue: '' },
} as const;

const TranslateDashboardList: FC = () => {
  const {
    searchPlaceholder,
    noDictionaries,
    noTranslatableContent,
    scrollToTop,
    fillAllContent,
    translateDictionary,
    goToDictionary,
  } = useIntlayer('translate-dashboard');
  const { params, setParam, setParams } = useSearchParamState(searchParams);
  const [searchInput, setSearchInput] = useState(params.search);
  const { setSearch } = useSearch({
    onSearch: (val) => setParam('search', val),
    onClear: () => setParam('search', ''),
    defaultValue: params.search,
  });
  const { locale: currentLocale } = useLocale();
  const { localeDictionaries, setLocaleDictionaries } = useDictionariesRecord();
  const { open: openDrawer } = useRightDrawer();
  const { mutateAsync: fillAll } = useFillAllTranslations();
  const { session } = useSession();
  const [dictionaryIdInView, setDictionaryIdInView] = useState<string>();
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);

  const { isOpen } = useDashboardRightPanel();
  const visualEditorKeys = useVisualEditorKeys();
  const activeVisualEditorKeys =
    isOpen(DashboardRightPanelId.VisualEditor) && visualEditorKeys.length > 0
      ? visualEditorKeys
      : undefined;

  const projectLocales =
    session?.project?.configuration?.internationalization?.locales ?? [];
  const defaultLocale =
    session?.project?.configuration?.internationalization?.defaultLocale;
  const access = useDictionaryAccess();
  const targetLocales = projectLocales.filter(
    (projectLocale) =>
      projectLocale !== defaultLocale &&
      !access.lockedLocales.includes(projectLocale)
  );

  const [persistedTopIndex, setPersistedTopIndex] = usePersistedStore(
    'intlayer-dashboard-scroll-index',
    0
  );

  // Isolate the mount-time index of the list from reactive updates
  const [initialTopIndex] = useState(persistedTopIndex);
  // Track scroll position for breadcrumbs without interrupting the list
  const [currentTopIndex, setCurrentTopIndex] = useState(persistedTopIndex);

  // Debounce the persisted store write to prevent high-frequency I/O loops during scroll
  useEffect(() => {
    const handler = setTimeout(() => {
      setPersistedTopIndex(currentTopIndex);
    }, 500);
    return () => clearTimeout(handler);
  }, [currentTopIndex, setPersistedTopIndex]);

  const notifyScroll = useDashboardScroll();

  useEffect(() => {
    notifyScroll(0);
  }, [notifyScroll]);

  // Refs for syncing scroll
  const rowListRef = useRef<TranslateRowListHandle>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
    isError,
    refetch,
  } = useInfiniteGetDictionaries({
    search: params.search,
    pageSize: 3,
    type: getDictionaryQueryTypes(params.type),
    tags: params.tags,
    location:
      params.location !== 'none'
        ? (params.location as 'none' | 'remote' | 'local' | 'both')
        : undefined,
    keys: activeVisualEditorKeys,
  });

  // A plain local (not `data?.pages` in deps) lets the React Compiler keep the
  // manual memoization below; otherwise it skips the whole component.
  const pages = data?.pages;

  const { selectedLocales } = useLocaleSwitcherContent();
  const { focusedContent, setFocusedContent } = useFocusUnmergedDictionary();

  // Locale-only dicts: received from the editor iframe, not yet in the remote API
  const localeOnlyDicts = useMemo(
    () =>
      Object.values(localeDictionaries ?? {}).filter(
        (dictionary): dictionary is Dictionary => !dictionary.id
      ),
    [localeDictionaries]
  );
  const filteredLocaleOnlyDicts = useMemo(() => {
    const types = params.type ? params.type.split(',') : [];
    return localeOnlyDicts.filter(
      (dictionary) =>
        (!activeVisualEditorKeys ||
          activeVisualEditorKeys.includes(dictionary.key)) &&
        getMatchesFilterTypes(dictionary, types)
    );
  }, [localeOnlyDicts, activeVisualEditorKeys, params.type]);

  // Memoized by the React Compiler on its arguments. Keep every reader below
  // this line: a forward reference makes the compiler skip the component.
  const allLoadedDictionaries = collectLoadedDictionaries(
    pages,
    filteredLocaleOnlyDicts
  );

  useEffect(() => {
    if (Object.keys(allLoadedDictionaries).length === 0) return;

    let hasChanges = false;
    const next = { ...localeDictionaries };
    for (const [key, value] of Object.entries(allLoadedDictionaries)) {
      if (next[key as LocalDictionaryId] !== value) {
        next[key as LocalDictionaryId] = value;
        hasChanges = true;
      }
    }

    if (hasChanges) {
      setLocaleDictionaries(next as any);
    }
  }, [allLoadedDictionaries, localeDictionaries]);

  // Locale-only dicts whose localId is not already covered by the API pages
  const localeOnlyForDisplay = useMemo(() => {
    const apiLocalIds = new Set(
      pages?.flatMap((page: any) =>
        (page.data as Dictionary[]).map((d) => d.localId).filter(Boolean)
      ) ?? []
    );
    return filteredLocaleOnlyDicts.filter(
      (dictionary) => dictionary.localId && !apiLocalIds.has(dictionary.localId)
    );
  }, [pages, filteredLocaleOnlyDicts]);

  const flattenedNodes: FlattenedDictionaryNode[] = useMemo(() => {
    const apiNodes =
      pages?.flatMap((page: any) =>
        (page.data as Dictionary[]).flatMap(flattenDictionary)
      ) ?? [];
    const localeNodes = localeOnlyForDisplay.flatMap(flattenDictionary);
    return [...apiNodes, ...localeNodes];
  }, [pages, localeOnlyForDisplay]);

  const mergedNodes = useMemo(
    () => mergeFlattenedNodes(flattenedNodes),
    [flattenedNodes]
  );

  const currentDictionaryKey =
    mergedNodes[currentTopIndex]?.[0]?.dictionary.key ?? '';

  /** Dictionaries sharing the key in view (variants, items), filled together */
  const currentDictionaries = Object.values(allLoadedDictionaries).filter(
    (dictionary) => dictionary.key === currentDictionaryKey
  );

  const handleTranslateCurrentDictionary = async () => {
    const dictionaryIds = currentDictionaries.flatMap((dictionary) =>
      dictionary.id ? [dictionary.id] : []
    );

    if (dictionaryIds.length > 0) {
      openDrawer('translation-status');
      await fillAll({
        targetLocales,
        mode: 'complete',
        dictionaryIds,
      });
    }
  };

  /** Dictionary at the top of the list, the only one shown in the toolbar */
  const dictionaryInView =
    currentDictionaries.find(
      (dictionary) => dictionary.localId === dictionaryIdInView
    ) ?? mergedNodes[currentTopIndex]?.[0]?.dictionary;

  // Dictionaries can exist without any field to translate (empty content)
  const hasLoadedDictionaries =
    localeOnlyForDisplay.length > 0 ||
    (pages?.some((page: any) => (page.data as Dictionary[]).length > 0) ??
      false);

  /** Indices of the rows opening a parent group, which show the full path */
  const parentPathStartIndices = useMemo(
    () => getParentPathStartIndices(mergedNodes),
    [mergedNodes]
  );

  /** Indices of the first row of each dictionary, used to draw separators */
  const groupStartIndices = useMemo(() => {
    const starts = new Set<number>();

    mergedNodes.forEach((nodes, index) => {
      if (
        index === 0 ||
        nodes[0].dictionary.key !== mergedNodes[index - 1][0].dictionary.key
      ) {
        starts.add(index);
      }
    });

    return starts;
  }, [mergedNodes]);

  return (
    <div className="relative flex size-full flex-1 flex-col gap-2 overflow-hidden">
      <SaveAllButton dictionaries={allLoadedDictionaries} />
      <div className="flex w-full shrink-0 items-center justify-between gap-4 px-4 pt-6 max-md:flex-wrap max-md:gap-y-3 md:px-10">
        <div className="flex flex-1 items-center gap-4 max-md:contents">
          <div className="w-full max-w-md max-md:max-w-none">
            <SearchInput
              placeholder={searchPlaceholder.value}
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSearch(e.target.value);
              }}
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <FilterButton
              appliedCount={countDictionaryFilters(
                parseDictionaryFilters(params)
              )}
              onClick={() => setIsFiltersModalOpen(true)}
            />
          </div>
        </div>
        <LocaleSwitcherContent />
      </div>

      <FiltersModal
        isOpen={isFiltersModalOpen}
        onClose={() => setIsFiltersModalOpen(false)}
        params={params}
        setParams={setParams}
      />

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex w-full items-center gap-3 border-b border-card px-4 py-2 md:px-10">
          <PopoverStatic identifier="scroll-to-top">
            <Button
              label={scrollToTop.value}
              variant="hoverable"
              color="text"
              size="icon-lg"
              Icon={ArrowUp}
              onClick={() => {
                setCurrentTopIndex(0);

                rowListRef.current?.scrollToTop('smooth');
              }}
            />
            <PopoverStatic.Detail identifier="scroll-to-top">
              <span className="flex gap-4 py-2 ps-4 pe-2 text-nowrap text-text">
                {scrollToTop}
                <KeyboardShortcut
                  shortcut="Alt + ArrowUp"
                  onTriggered={() => {
                    setCurrentTopIndex(0);

                    rowListRef.current?.scrollToTop();
                  }}
                  size="sm"
                />
              </span>
            </PopoverStatic.Detail>
          </PopoverStatic>

          <span className="min-w-0 truncate md:ms-10 md:shrink-0">
            {currentDictionaryKey}
          </span>

          {currentDictionaryKey && (
            <PopoverStatic identifier="go-to-dictionary">
              <Link
                label={goToDictionary.value}
                to={`${App_Dashboard_Dictionaries_Path}/${currentDictionaryKey}`}
              >
                <Button
                  label={goToDictionary.value}
                  variant="hoverable"
                  color="text"
                  size="icon-md"
                  Icon={ArrowRight}
                />
              </Link>
              <PopoverStatic.Detail identifier="go-to-dictionary">
                <span className="flex gap-4 py-2 ps-4 pe-2 text-nowrap text-text">
                  {goToDictionary}
                </span>
              </PopoverStatic.Detail>
            </PopoverStatic>
          )}

          <ScrollFade
            orientation="horizontal"
            className="ms-auto flex min-w-0 items-center gap-4 max-md:hidden"
          >
            {dictionaryInView && (
              <DictionaryIdentity
                key={dictionaryInView.localId}
                dictionary={dictionaryInView}
              />
            )}
          </ScrollFade>

          <PopoverStatic
            identifier="translate-dictionary"
            className="shrink-0 max-md:ms-auto"
          >
            <Button
              label={fillAllContent.value}
              variant="outline-subtle"
              size="custom"
              roundedSize="sm"
              className="h-9 px-3 text-sm"
              Icon={WandSparkles}
              iconClassName="me-2 size-4"
              disabled={access.write === 'none' || targetLocales.length === 0}
              onClick={handleTranslateCurrentDictionary}
            >
              {fillAllContent}
            </Button>
            <PopoverStatic.Detail
              identifier="translate-dictionary"
              xAlign="end"
            >
              <span className="block px-4 py-2 text-nowrap text-text">
                {translateDictionary}
              </span>
            </PopoverStatic.Detail>
          </PopoverStatic>
        </div>

        <div
          ref={headerRef}
          className="flex w-full shrink-0 items-center overflow-x-hidden bg-background px-4 py-2 md:px-10"
        >
          {/* Matches TranslateRow Structure (flex-1 gap-2) */}
          <div className="flex w-full flex-1 gap-2">
            {selectedLocales.map((locale) => (
              <div
                key={locale}
                className="ms-4 min-w-[min(28rem,calc(100vw-4.5rem))] flex-1 font-medium text-neutral"
                suppressHydrationWarning
              >
                {getLocaleName(locale, currentLocale)}
              </div>
            ))}
          </div>
        </div>
        {isError && !pages?.length ? (
          <PageError onRetry={() => refetch()} />
        ) : isPending ? (
          <TranslateSkeleton showToolBar={false} />
        ) : mergedNodes.length > 0 ? (
          <TranslateRowList
            ref={rowListRef}
            rowCount={mergedNodes.length}
            initialIndex={initialTopIndex}
            onScroll={(scrollElement) => {
              const { scrollLeft, scrollTop } = scrollElement;

              if (headerRef.current) headerRef.current.scrollLeft = scrollLeft;
              notifyScroll(scrollTop);
              setDictionaryIdInView(getDictionaryIdInView(scrollElement));
            }}
            onStartIndexChange={setCurrentTopIndex}
            renderRow={(index) => (
              <>
                {groupStartIndices.has(index) && index > 0 && (
                  <div className="border-t border-card" />
                )}
                <TranslateRow
                  access={access}
                  nodes={mergedNodes[index]}
                  isParentPathStart={parentPathStartIndices.has(index)}
                  selectedLocales={selectedLocales}
                  selectedKeyPath={focusedContent?.keyPath ?? []}
                  onFocusField={(dictionaryKey, dictionaryLocalId, keyPath) =>
                    setFocusedContent({
                      dictionaryKey,
                      dictionaryLocalId: dictionaryLocalId as
                        | LocalDictionaryId
                        | undefined,
                      keyPath,
                    })
                  }
                />
              </>
            )}
            onEndReached={() => {
              if (hasNextPage) fetchNextPage();
            }}
            isFetchingNextPage={isFetchingNextPage}
          />
        ) : hasLoadedDictionaries ? (
          <EmptyState
            glyph="languages"
            title={noTranslatableContent.title}
            description={noTranslatableContent.description}
          />
        ) : !activeVisualEditorKeys &&
          !params.search &&
          !params.tags &&
          !params.type &&
          params.location === 'none' ? (
          <EmptyDictionaries />
        ) : (
          <NoResults
            title={noDictionaries}
            onReset={
              params.search ||
              params.type ||
              params.tags ||
              params.location !== 'none'
                ? () => {
                    setSearchInput('');
                    setSearch('');
                    setParams({
                      search: '',
                      tags: '',
                      type: '',
                      location: 'none',
                    });
                  }
                : undefined
            }
          />
        )}
      </div>
    </div>
  );
};

export const TranslateDashboard: FC = () => {
  const configuration = useConfiguration();

  const availableLocales = configuration?.internationalization?.locales;

  return (
    <Suspense fallback={<TranslateSkeleton />}>
      <LocaleSwitcherContentProvider availableLocales={availableLocales ?? []}>
        <TranslateDashboardList />
      </LocaleSwitcherContentProvider>
    </Suspense>
  );
};
