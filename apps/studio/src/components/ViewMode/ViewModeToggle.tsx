import { LayoutGrid, List } from '@intlayer/design-system/icons';
import { ViewSwitch } from '@intlayer/design-system/switch-selector';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ViewMode } from '#hooks/useViewMode';

type ViewModeToggleProps = {
  value: ViewMode;
  onChange: (viewMode: ViewMode) => void;
  className?: string;
};

/** List / grid switch of the lists. */
export const ViewModeToggle: FC<ViewModeToggleProps> = (props) => {
  const content = useIntlayer('view-mode-toggle');

  return (
    <ViewSwitch<ViewMode>
      {...props}
      label={content.label.value}
      options={[
        { value: 'list', label: content.list.value, Icon: List },
        { value: 'grid', label: content.grid.value, Icon: LayoutGrid },
      ]}
    />
  );
};
