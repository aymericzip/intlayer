import type {
  FunnelTarget,
  FunnelTargetOption,
} from '@intlayer/backend-contract/analytics';
import { Button } from '@intlayer/design-system/button';
import { GripVertical, Plus } from '@intlayer/design-system/icons';
import { SearchInput } from '@intlayer/design-system/input';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { Skeleton } from '#components/Skeleton';
import { FunnelTargetLabel } from './FunnelTargetLabel';
import { parseTypedPage } from './funnelUtils';
import type { FunnelTargetDragProps } from './useFunnelDrag';

const COMPACT_FORMAT = {
  notation: 'compact',
} as const;

/** Pages, or signals, listed at once: the search finds the others. */
const MAX_LISTED_TARGETS = 40;

type FunnelPaletteProps = {
  options: FunnelTargetOption[];
  isLoading: boolean;
  /** Tells what a click does, when it is not adding a step at the end. */
  hint: ReactNode;
  onAdd: (target: FunnelTarget) => void;
  getDragProps: (target: FunnelTarget) => FunnelTargetDragProps;
};

/** Pages and signals of the project, to drag into the funnel or to click. */
export const FunnelPalette: FC<FunnelPaletteProps> = ({
  options,
  isLoading,
  hint,
  onAdd,
  getDragProps,
}) => {
  const content = useIntlayer('analytics-funnels');
  const formatNumber = useNumber();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const typedPage = parseTypedPage(search);

  const listOptions = (type: FunnelTarget['type']) =>
    options
      .filter(
        (option) =>
          option.type === type && option.value.toLowerCase().includes(query)
      )
      .slice(0, MAX_LISTED_TARGETS);
  const groups = [
    { type: 'goal', title: content.signalsGroup, items: listOptions('goal') },
    { type: 'page', title: content.pagesGroup, items: listOptions('page') },
  ].filter(({ items }) => items.length > 0);
  const isTypedPageListed = options.some(
    ({ type, value }) => type === 'page' && value === typedPage?.value
  );

  const renderTarget = (target: FunnelTarget, detail: ReactNode) => (
    <li
      key={`${target.type}:${target.value}`}
      className="group flex cursor-grab items-center gap-1 rounded-lg ps-1 transition-colors hover:bg-neutral/10 active:cursor-grabbing"
      {...getDragProps({ type: target.type, value: target.value })}
    >
      <GripVertical
        className="size-3.5 shrink-0 text-neutral/50 group-hover:text-neutral"
        aria-hidden
      />
      <Button
        label={content.addTarget({ name: target.value }).value}
        variant="none"
        textAlign="left"
        isFullWidth
        className="min-w-0 cursor-[inherit] py-1.5"
        onClick={() => onAdd({ type: target.type, value: target.value })}
      >
        <span className="flex w-full min-w-0 items-center justify-between gap-2">
          <FunnelTargetLabel target={target} />
          <span className="shrink-0 text-xs text-neutral tabular-nums">
            {detail}
          </span>
        </span>
      </Button>
    </li>
  );

  return (
    <aside
      className="flex min-w-0 flex-col gap-3"
      aria-label={content.paletteTitle.value}
    >
      <SearchInput
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={content.searchPlaceholder.value}
        aria-label={content.searchPlaceholder.value}
        shortcutEnabled={false}
      />
      <p className="text-xs text-neutral">{hint}</p>
      <ScrollFade className="flex max-h-72 flex-col gap-4 lg:max-h-128">
        {isLoading && <Skeleton className="h-40 w-full" />}
        {typedPage && !isTypedPageListed && (
          <ul>
            {renderTarget(typedPage, <Plus className="size-3.5" aria-hidden />)}
          </ul>
        )}
        {groups.map(({ type, title, items }) => (
          <div key={type} className="flex flex-col gap-1">
            <h4 className="px-1 text-xs font-medium text-neutral">{title}</h4>
            <ul className="flex flex-col">
              {items.map((option) =>
                renderTarget(option, formatNumber(option.count, COMPACT_FORMAT))
              )}
            </ul>
          </div>
        ))}
        {!isLoading && groups.length === 0 && !typedPage && (
          <p className="py-6 text-center text-sm text-neutral">
            {content.noTarget}
          </p>
        )}
      </ScrollFade>
    </aside>
  );
};
