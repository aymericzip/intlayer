import { ArrowRight } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDocTitles } from '../DocPage/DocTitlesContext';
import { useTitlesTree } from '../DocPage/useTitlesTree';

type TableOfContentsProps = {
  /** Heading levels to list, in nesting order. */
  levels: number[];
  maxDepth?: number;
  className?: string;
  contentId?: string;
};

/** In-article outline with native fragment links and the current reading position. */
export const TableOfContents: FC<TableOfContentsProps> = ({
  levels,
  maxDepth = 2,
  className,
  contentId = 'content',
}) => {
  const { onThisPage } = useIntlayer('doc-page-layout');
  const { activeParent, activeChild } = useDocTitles();
  const { topLevelHeadings, headingMap, headingTexts, isLoading } =
    useTitlesTree({ levels, contentId });

  if (isLoading || !topLevelHeadings.length) return null;

  const activeHeading =
    activeChild &&
    headingMap.has(activeChild) &&
    (maxDepth > 1 || topLevelHeadings.includes(activeChild))
      ? activeChild
      : activeParent;

  const renderHeadings = (headings: HTMLElement[], depth: number) => (
    <ul className={cn(depth > 0 && 'ms-4 border-s border-foreground/15 ps-3')}>
      {headings.map((heading) => {
        const title = headingTexts.get(heading);
        if (!title) return null;

        const children = headingMap.get(heading);

        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              aria-current={heading === activeHeading ? 'location' : undefined}
              className={cn(
                'group flex min-h-10 rtl-mirror-icons items-center justify-between gap-4 border-b border-foreground/15 py-2 leading-snug text-foreground/85 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 aria-current:font-semibold aria-current:text-foreground',
                depth > 0 && 'text-sm text-muted-foreground'
              )}
            >
              <span>{title}</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground/50 transition-colors duration-300 group-hover:text-foreground group-aria-current:text-foreground"
              />
            </a>
            {children?.length && depth + 1 < maxDepth
              ? renderHeadings(children, depth + 1)
              : null}
          </li>
        );
      })}
    </ul>
  );

  return (
    <nav aria-label={onThisPage.value} className={cn('sm:mx-5', className)}>
      {renderHeadings(topLevelHeadings, 0)}
    </nav>
  );
};
