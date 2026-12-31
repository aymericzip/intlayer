import { Container } from '@intlayer/design-system/container';
import { Check, Plus } from '@intlayer/design-system/icons';
import { SearchInput } from '@intlayer/design-system/input';
import { Loader } from '@intlayer/design-system/loader';
import { searchItems } from '@intlayer/design-system/utils';
import {
  type FC,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useState,
} from 'react';

/** The search field appears from this number of items. */
const MIN_ITEMS_WITH_SEARCH = 5;

const ROW_CLASS_NAME =
  'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-start text-sm font-medium text-text transition-colors hover:bg-text/5 focus-visible:bg-text/10 focus-visible:outline-none group-has-[input:focus]/selector:data-first-match:bg-text/10';

export type SelectorMenuItem = {
  id: string;
  name: string;
  /** Other texts the search looks in, the most relevant first. */
  keywords?: (string | undefined)[];
  icon: ReactNode;
  badge?: ReactNode;
};

type SelectorMenuProps = {
  title: ReactNode;
  items: SelectorMenuItem[];
  selectedId?: string;
  /** Item being selected: shows a loader and ignores other clicks. */
  pendingId?: string;
  onSelect: (id: string) => void;
  search?: { placeholder: string; emptyMessage: ReactNode };
  createAction?: { label: string; text: ReactNode; onClick: () => void };
};

/**
 * Moves the focus through the search field and the rows with the arrow keys.
 * Typing on a row goes back to the search field.
 */
const handleMenuNavigation = (event: KeyboardEvent<HTMLElement>) => {
  const { key, currentTarget: menu, target } = event;

  if (event.nativeEvent.isComposing) return;

  if (key === 'ArrowDown' || key === 'ArrowUp') {
    const controls = [
      ...menu.querySelectorAll<HTMLElement>('input[type="search"], button'),
    ];
    // The first match is already highlighted while the search has the focus
    const highlightedRow =
      key === 'ArrowDown' && target instanceof HTMLInputElement
        ? menu.querySelector<HTMLElement>('[data-first-match]')
        : null;
    const currentIndex = controls.indexOf(
      highlightedRow ?? (target as HTMLElement)
    );
    const offset = key === 'ArrowDown' ? 1 : -1;
    const nextIndex =
      (currentIndex + offset + controls.length) % controls.length;

    event.preventDefault();
    controls[nextIndex]?.focus();
    return;
  }

  const isTyping = (key.length === 1 && key !== ' ') || key === 'Backspace';

  if (!isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

  // Focused before the character is inserted, the field receives it
  menu.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
};

/** Panel content of the organization, project and environment menus. */
export const SelectorMenu: FC<SelectorMenuProps> = ({
  title,
  items,
  selectedId,
  pendingId,
  onSelect,
  search,
  createAction,
}) => {
  const [query, setQuery] = useState('');

  const hasSearch = search && items.length >= MIN_ITEMS_WITH_SEARCH;
  const displayedItems = hasSearch
    ? searchItems(items, query, ({ name, keywords = [] }) => [
        name,
        ...keywords,
      ])
    : items;
  const hasItems = displayedItems.length > 0;
  // Row selected by Enter from the search field
  const firstMatchId =
    hasSearch && query.trim() ? displayedItems[0]?.id : undefined;

  const handleSelect = (id: string) => {
    if (pendingId || id === selectedId) return;

    onSelect(id);
  };

  /** Starts from an empty search when the focus comes from the trigger. */
  const handleFocus = ({
    currentTarget: menu,
    relatedTarget: previousElement,
  }: FocusEvent<HTMLElement>) => {
    if (previousElement && !menu.contains(previousElement)) setQuery('');
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;

    event.preventDefault();

    if (firstMatchId) handleSelect(firstMatchId);
  };

  return (
    <Container
      transparency="none"
      padding="none"
      roundedSize="xl"
      onKeyDown={handleMenuNavigation}
      onFocus={handleFocus}
      className="group/selector w-72 max-w-[calc(100vw-1rem)] gap-1 border border-neutral/15 p-1.5 shadow-lg"
      isScrollable={hasItems}
      scrollClassName="max-h-[min(20rem,60dvh)]"
      header={
        hasSearch ? (
          <div className="mb-3">
            <SearchInput
              aria-label={search.placeholder}
              placeholder={search.placeholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              shortcutEnabled={false}
              className="rounded-lg supports-[corner-shape:squircle]:rounded-xl"
            />
          </div>
        ) : (
          <span className="px-2 pt-1.5 pb-0.5 text-xs text-neutral">
            {title}
          </span>
        )
      }
      footer={
        createAction && (
          <div className="-mx-1.5 mt-0.5 border-t border-neutral/15 px-1.5 pt-1.5">
            <button
              type="button"
              aria-label={createAction.label}
              onClick={createAction.onClick}
              className={ROW_CLASS_NAME}
            >
              <span className="flex size-7 shrink-0 items-center justify-center text-neutral">
                <Plus className="size-4" aria-hidden />
              </span>
              {createAction.text}
            </button>
          </div>
        )
      }
    >
      {hasItems ? (
        <ul className="flex flex-col gap-0.5">
          {displayedItems.map(({ id, name, icon, badge }) => (
            <li key={id}>
              <button
                type="button"
                aria-label={name}
                aria-current={id === selectedId || undefined}
                aria-busy={id === pendingId || undefined}
                aria-disabled={Boolean(pendingId) || undefined}
                data-first-match={id === firstMatchId || undefined}
                onClick={() => handleSelect(id)}
                className={ROW_CLASS_NAME}
              >
                {icon}
                <span className="min-w-0 flex-1 truncate" title={name}>
                  {name}
                </span>
                {badge}
                {id === pendingId ? (
                  <Loader className="size-4 flex-none" />
                ) : (
                  id === selectedId && (
                    <Check className="size-4 shrink-0" aria-hidden />
                  )
                )}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <span className="px-2 py-6 text-center text-sm text-neutral">
          {search?.emptyMessage}
        </span>
      )}
    </Container>
  );
};
