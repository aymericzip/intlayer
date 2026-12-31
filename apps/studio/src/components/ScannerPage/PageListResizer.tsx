import { usePersistedStore } from '@intlayer/design-system/hooks';
import { WithResizer } from '@intlayer/design-system/with-resizer';
import type { FC, PropsWithChildren } from 'react';
import { useIntlayer } from 'react-intlayer';

const PAGE_LIST_WIDTH_STORAGE_KEY = 'scanner-page-list-width';

/** Width (px) of the page list until the user resizes it. */
const DEFAULT_PAGE_LIST_WIDTH = 256;
const MIN_PAGE_LIST_WIDTH = 200;
const MAX_PAGE_LIST_WIDTH = 560;

/**
 * Lets the user drag the edge of the page list, and remembers its width on the
 * device. On small screens, the list takes the full width above the report.
 */
export const PageListResizer: FC<PropsWithChildren> = ({ children }) => {
  const { resizePageList } = useIntlayer('dashboard-localization-scanner');
  const [width, setWidth] = usePersistedStore<number>(
    PAGE_LIST_WIDTH_STORAGE_KEY,
    DEFAULT_PAGE_LIST_WIDTH
  );

  return (
    <WithResizer
      initialWidth={DEFAULT_PAGE_LIST_WIDTH}
      width={width}
      minWidth={MIN_PAGE_LIST_WIDTH}
      maxWidth={MAX_PAGE_LIST_WIDTH}
      onWidthChange={setWidth}
      aria-label={resizePageList.value}
      style={false}
      className="max-md:h-auto! max-md:w-full! max-md:max-w-none!"
      // In the flow on small screens, where the list sets the height
      contentClassName="max-md:static! max-md:h-auto!"
      // Sits over the border, clear of the scrollbar
      handleClassName="-inset-e-1.5! w-2! transition-colors hover:bg-text/10 active:bg-text/20 max-md:hidden"
    >
      {children}
    </WithResizer>
  );
};
