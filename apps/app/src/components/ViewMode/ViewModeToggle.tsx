import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { LayoutGrid, List } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ViewMode } from '#hooks/useViewMode';

type ViewModeToggleProps = {
  value: ViewMode;
  onChange: (viewMode: ViewMode) => void;
  className?: string;
};

/** List / grid switch built on the design system `SwitchSelector`. */
export const ViewModeToggle: FC<ViewModeToggleProps> = ({
  value,
  onChange,
  className,
}) => {
  const content = useIntlayer('view-mode-toggle');
  const choices: SwitchSelectorChoices<ViewMode> = [
    {
      value: 'list',
      content: <List className="size-4" aria-hidden />,
      'aria-label': content.list.value,
      title: content.list.value,
    },
    {
      value: 'grid',
      content: <LayoutGrid className="size-4" aria-hidden />,
      'aria-label': content.grid.value,
      title: content.grid.value,
    },
  ];

  return (
    <SwitchSelector<ViewMode>
      aria-label={content.label.value}
      className={cn(
        'h-9 rounded-xl border border-neutral/30 bg-card/50 p-0.5 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl',
        className
      )}
      itemClassName="flex h-full items-center justify-center rounded-lg px-3 py-0"
      indicatorClassName="rounded-lg [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-xl"
      choices={choices}
      value={value}
      onChange={onChange}
      color="text"
      size="sm"
    />
  );
};
