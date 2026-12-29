import { cn } from '@intlayer/design-system/utils';
import { type FC, useRef } from 'react';
import { useDocTitles } from '../DocTitlesContext';

export const TOCProgressBar: FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    topLevelHeadings,
    headingMap,
    headingTexts,
    activeParent,
    activeChild,
  } = useDocTitles();

  // Flatten the headings tree for sequential display
  const flatHeadings: HTMLElement[] = [];
  topLevelHeadings.forEach((h2) => {
    flatHeadings.push(h2);
    const children = headingMap.get(h2) ?? [];
    flatHeadings.push(...children);
  });

  if (flatHeadings.length === 0) return null;

  // Determine active heading
  const activeHeading = activeChild ?? activeParent;

  const handleScrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      ref={containerRef}
      // Pointer shortcut: the titles next to it hold the same links
      aria-hidden="true"
      className="no-scrollbar sticky top-16 mt-16 flex max-h-[50lvh] w-9 flex-col items-center self-start overflow-y-auto py-1"
      style={{ maxHeight: '308px' }}
    >
      {flatHeadings.map((heading) => {
        const { id } = heading;
        const title = headingTexts.get(heading) ?? '';
        const isActive = heading === activeHeading;

        return (
          <button
            key={id}
            type="button"
            tabIndex={-1}
            className={cn(
              // Touching buttons as wide as the column, so the hover never drops
              'group/bar flex h-3.5 w-full shrink-0 cursor-pointer items-center justify-center',
              // Neighbors of the hovered bar; a touch would leave them stretched
              'pointer-fine:[&:has(+button:hover)>span]:w-5.5 pointer-fine:[&:hover+button>span]:w-5.5'
            )}
            aria-label={title}
            title={title}
            data-toc-active={isActive ? '' : undefined}
            onClick={() => handleScrollTo(id)}
          >
            <span
              className={cn(
                'w-4.5 rounded-full transition-[width,height,background-color] duration-300 ease-in-out group-hover/bar:w-7 motion-reduce:transition-none',
                isActive
                  ? 'h-0.75 bg-text'
                  : 'h-0.5 bg-text/50 group-hover/bar:bg-text/70 dark:bg-text/35 dark:group-hover/bar:bg-text/60'
              )}
            />
          </button>
        );
      })}
    </div>
  );
};
