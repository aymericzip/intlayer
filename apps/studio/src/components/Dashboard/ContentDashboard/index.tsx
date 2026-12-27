import {
  useGetDictionaries,
  useGetDictionary,
} from '@intlayer/design-system/api';
import '@intlayer/design-system/markdown-editor.css';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DictionaryFieldEditor } from '@intlayer/design-system/dictionary-field-editor';
import { useDictionariesRecord } from '@intlayer/design-system/editor';
import { Pin, PinOff } from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import {
  App_Dashboard_Collections_Path,
  App_Dashboard_Dictionaries_Path,
  App_Dashboard_Variants_Path,
} from '@intlayer/design-system/routes';
import type { Dictionary } from '@intlayer/types/dictionary';
import { useQueryClient } from '@tanstack/react-query';
import { type FC, Suspense, useEffect, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTheme } from '#/providers/ThemeProvider';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { LinkedFlagBlock } from '#components/Experiments/LinkedFlagBlock';
import { getDictionaryVariantName } from '#components/Experiments/utils/experimentUtils';
import { useDictionarySidebar } from '#hooks/useDictionarySidebar';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { ContentDashboardSkeleton } from './ContentDashboardSkeleton';
import {
  type ContentDashboardKind,
  getMovedDictionaryKind,
} from './dictionaryKind';

/** List route each kind returns to. */
const KIND_LIST_PATH = {
  dictionary: App_Dashboard_Dictionaries_Path,
  collection: App_Dashboard_Collections_Path,
  variant: App_Dashboard_Variants_Path,
} as const satisfies Record<ContentDashboardKind, string>;

type ContentDashboardContentProps = {
  dictionaryKey: string;
  /** Which section the editor was opened from. Defaults to `dictionary`. */
  kind?: ContentDashboardKind;
};

export const ContentDashboard: FC<ContentDashboardContentProps> = ({
  dictionaryKey,
  kind = 'dictionary',
}) => {
  const listPath = KIND_LIST_PATH[kind];
  const { resolvedTheme } = useTheme();
  const {
    data: dictionaryResult,
    isPending,
    isError,
  } = useGetDictionary(dictionaryKey);
  const { data: siblingsResult } = useGetDictionaries(
    { keys: [dictionaryKey], pageSize: 200 },
    { enabled: Boolean(dictionaryKey) }
  );
  const { localeDictionaries } = useDictionariesRecord();
  const queryClient = useQueryClient();
  const {
    pinDictionary: pinDictionaryLabel,
    unpinDictionary: unpinDictionaryLabel,
  } = useIntlayer('dashboard-sidebar');
  const { notAccessible } = useIntlayer('content-dashboard');
  const { pin, unpin, isPinned, trackVisit } = useDictionarySidebar();
  // Only plain dictionaries feed the dictionary sidebar entries
  const isPlainDictionary = kind === 'dictionary';

  const navigate = useLocalizedNavigate();

  const remoteDictionary = dictionaryResult?.data;

  const localeDictionary = useMemo(
    () =>
      Object.values(localeDictionaries ?? {}).find(
        (d): d is Dictionary => d.key === dictionaryKey
      ),
    [localeDictionaries, dictionaryKey]
  );

  // Every dictionary sharing this key, as listed in the dictionary list:
  // backend ones plus local-only ones (not pushed yet, so without `id`)
  const siblings: Dictionary[] = useMemo(
    () => [
      ...((siblingsResult?.data as Dictionary[] | undefined) ?? []),
      ...Object.values(localeDictionaries ?? {}).filter(
        (localeOnlyDictionary): localeOnlyDictionary is Dictionary =>
          localeOnlyDictionary.key === dictionaryKey && !localeOnlyDictionary.id
      ),
    ],
    [siblingsResult, localeDictionaries, dictionaryKey]
  );

  // Named variants: the flag driving them is shown from every entry point
  const variantNames = useMemo(
    () =>
      [...new Set(siblings.map(getDictionaryVariantName))].filter(
        (variantName) => variantName !== 'default'
      ),
    [siblings]
  );

  // Item / variant selection is handled inside the editor
  const dictionary = remoteDictionary ?? localeDictionary;
  const isAccessible = Boolean(dictionary);

  // Only record dictionaries reachable from the active project, so a
  // dictionary of another project never lands in this project's sidebar.
  useEffect(() => {
    if (isAccessible && isPlainDictionary) {
      trackVisit(dictionaryKey);
    }
  }, [dictionaryKey, isAccessible, isPlainDictionary, trackVisit]);

  const handleSave = (savedDictionary: Dictionary) => {
    queryClient.invalidateQueries({ queryKey: ['dictionary', dictionaryKey] });

    // A new type lists the dictionary in another section: follow it
    const movedKind = getMovedDictionaryKind(
      siblings.find(({ id }) => id === savedDictionary.id),
      savedDictionary,
      kind
    );

    if (movedKind) {
      navigate({
        to: `${KIND_LIST_PATH[movedKind]}/$dictionaryKey`,
        params: { dictionaryKey },
      });
    }
  };

  const pinned = isPinned(dictionaryKey);

  return (
    <Suspense fallback={<ContentDashboardSkeleton />}>
      {!dictionary && isPending && !isError ? (
        <ContentDashboardSkeleton />
      ) : (
        <div className="flex h-full min-h-0 w-full flex-1 flex-col">
          {!dictionary && (isError || !isPending) && (
            <EmptyState
              glyph="lock"
              title={notAccessible.title}
              description={notAccessible.description}
            >
              <Button
                type="button"
                variant="outline"
                color="text"
                label={notAccessible.backToDictionaries.value}
                onClick={() => navigate({ to: listPath })}
              >
                {notAccessible.backToDictionaries}
              </Button>
            </EmptyState>
          )}
          {dictionary && (kind === 'variant' || variantNames.length > 0) && (
            <LinkedFlagBlock
              target={{ type: 'dictionary', name: dictionaryKey }}
              className="border-b border-neutral/20 px-4 py-3 md:px-10"
              variantNames={variantNames}
            />
          )}
          {dictionary && (
            <DictionaryFieldEditor
              dictionary={dictionary}
              siblings={siblings}
              onClickDictionaryList={() => navigate({ to: listPath })}
              onOpenDictionary={(relatedDictionary) =>
                navigate({
                  to: '/dictionary/$dictionaryKey',
                  params: { dictionaryKey: relatedDictionary.key },
                })
              }
              onOpenTag={(tagKey) =>
                navigate({ to: '/tags/$tagKey', params: { tagKey } })
              }
              isDarkMode={resolvedTheme === 'dark'}
              mode={['remote']}
              onDelete={() => {
                navigate({ to: listPath });
              }}
              onSave={handleSave}
              rightContent={
                isPlainDictionary ? (
                  <PopoverStatic identifier={`pin-${dictionaryKey}`}>
                    <Button
                      type="button"
                      variant="hoverable"
                      color="text"
                      size="icon-md"
                      Icon={pinned ? PinOff : Pin}
                      onClick={() => {
                        if (pinned) {
                          unpin(dictionaryKey);
                        } else {
                          pin(dictionaryKey);
                        }
                      }}
                      label={String(
                        pinned ? unpinDictionaryLabel : pinDictionaryLabel
                      )}
                      aria-label={String(
                        pinned ? unpinDictionaryLabel : pinDictionaryLabel
                      )}
                      title={String(
                        pinned ? unpinDictionaryLabel : pinDictionaryLabel
                      )}
                    />
                    <PopoverStatic.Detail
                      identifier={`pin-${dictionaryKey}`}
                      xAlign="end"
                    >
                      <Container padding="sm" roundedSize="xl">
                        <span className="text-nowrap">
                          {String(
                            pinned ? unpinDictionaryLabel : pinDictionaryLabel
                          )}
                        </span>
                      </Container>
                    </PopoverStatic.Detail>
                  </PopoverStatic>
                ) : undefined
              }
            />
          )}
        </div>
      )}
    </Suspense>
  );
};
