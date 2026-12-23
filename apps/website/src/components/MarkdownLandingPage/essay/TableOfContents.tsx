import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { handleSectionLinkClick } from '~/components/ProductLanding/scrollToSection';

export type Heading = { id: string; title: string };

type TableOfContentsProps = {
  label: ReactNode;
  headings: readonly Heading[];
  activeId: string;
};

/** Links to the titles of the text, the one being read standing out. */
export const TableOfContents: FC<TableOfContentsProps> = ({
  label,
  headings,
  activeId,
}) => (
  <nav className="text-sm">
    <p className="mb-3 text-muted-foreground">{label}</p>
    <ol className="border-s border-text/10">
      {headings.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            onClick={handleSectionLinkClick}
            aria-current={id === activeId ? 'location' : undefined}
            className={cn(
              '-ms-px block border-s py-1.5 ps-4 leading-6 transition-colors hover:text-foreground motion-reduce:transition-none',
              id === activeId
                ? 'border-emerald-600! font-medium text-emerald-700 dark:border-emerald-400! dark:text-emerald-300'
                : 'border-transparent text-muted-foreground'
            )}
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  </nav>
);
