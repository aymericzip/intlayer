import { Container } from '@intlayer/design-system/container';
import { SearchInput } from '@intlayer/design-system/input';
import { Loader } from '@intlayer/design-system/loader';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { Check, Plus } from 'lucide-react';
import { type FC, type ReactNode, useState } from 'react';

/** The search field appears from this number of items. */
const MIN_ITEMS_WITH_SEARCH = 5;

const ROW_CLASS_NAME =
  'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-start text-sm font-medium text-text transition-colors hover:bg-text/5 focus-visible:bg-text/10 focus-visible:outline-none';

export type SelectorMenuItem = {
  id: string;
  name: string;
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

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const hasSearch = search && items.length >= MIN_ITEMS_WITH_SEARCH;
  const displayedItems = hasSearch
    ? items.filter(({ name }) =>
        name.toLocaleLowerCase().includes(normalizedQuery)
      )
    : items;

  const handleSelect = (id: string) => {
    if (pendingId || id === selectedId) return;

    onSelect(id);
  };

  return (
    <Container
      transparency="none"
      padding="none"
      roundedSize="xl"
      className="w-72 max-w-[calc(100vw-1rem)] gap-1 border border-neutral/15 p-1.5 shadow-lg"
    >
      {hasSearch ? (
        <div className="mb-3">
          <SearchInput
            aria-label={search.placeholder}
            placeholder={search.placeholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            shortcutEnabled={false}
          />
        </div>
      ) : (
        <span className="px-2 pt-1.5 pb-0.5 text-xs text-neutral">{title}</span>
      )}

      {displayedItems.length > 0 ? (
        <ScrollFade className="max-h-[min(20rem,60dvh)] overflow-y-auto">
          <ul className="flex flex-col gap-0.5">
            {displayedItems.map(({ id, name, icon, badge }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-label={name}
                  aria-current={id === selectedId || undefined}
                  aria-busy={id === pendingId || undefined}
                  aria-disabled={Boolean(pendingId) || undefined}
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
        </ScrollFade>
      ) : (
        <span className="px-2 py-6 text-center text-sm text-neutral">
          {search?.emptyMessage}
        </span>
      )}

      {createAction && (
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
      )}
    </Container>
  );
};
