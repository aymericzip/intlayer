import type { IconComponent } from '@components/Icons';
import { cn } from '@utils/cn';
import type { FC, ReactNode } from 'react';

/** Horizontal offset (px) of the level 2+ branch from the level 1 trunk */
const TREE_NESTED_BRANCH_OFFSET = 24;

/** Start padding of a nested sidebar row, `undefined` at the top level. */
export const getSidebarItemStyle = (level: number) =>
  level > 0
    ? { paddingInlineStart: 16 + level * TREE_NESTED_BRANCH_OFFSET }
    : undefined;

type SidebarItemClassNameOptions = {
  /** `danger` renders the entry in the error color. */
  tone?: 'danger';
  isCollapsed?: boolean;
  className?: string | false;
};

/** Classes of a row of the sidebar, whether it is a link or a button. */
export const getSidebarItemClassName = ({
  tone,
  isCollapsed = false,
  className,
}: SidebarItemClassNameOptions = {}): string =>
  cn(
    'relative flex w-full items-center justify-center rounded-lg px-2 py-2 text-sm group-data-[active=true]/sidebar-item:font-medium aria-[current]:bg-current/0',
    tone === 'danger'
      ? 'text-error/80 group-data-[active=true]/sidebar-item:text-error hover:text-error'
      : 'text-text/80 group-data-[active=true]/sidebar-item:text-text',
    className,
    isCollapsed
      ? // The hidden title would keep the gap of the link, off-centering the icon
        'gap-0!'
      : 'justify-start gap-3 px-4 md:py-1.5'
  );

type SidebarTreeConnectorProps = {
  level: number;
  continuationLevels?: readonly number[];
};

/** Vertical lines linking a nested sidebar row to its parents. */
export const SidebarTreeConnector: FC<SidebarTreeConnectorProps> = ({
  level,
  continuationLevels = [],
}) =>
  [...continuationLevels, level].map((depth) => (
    <span
      key={depth}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 w-px bg-neutral/40"
      style={{
        insetInlineStart: 16 + (depth - 1) * TREE_NESTED_BRANCH_OFFSET,
      }}
    />
  ));

type SidebarItemContentProps = {
  Icon?: IconComponent | null;
  children: ReactNode;
};

/** Icon and title of a row of the sidebar. */
export const SidebarItemContent: FC<SidebarItemContentProps> = ({
  Icon,
  children,
}) => (
  <>
    {Icon && <Icon className="size-4 shrink-0" />}
    <span className="min-w-0 flex-1 truncate text-start">{children}</span>
  </>
);

type SidebarHeadingProps = { id?: string; children: ReactNode };

/** Name of a group of rows of the sidebar. */
export const SidebarHeading: FC<SidebarHeadingProps> = ({ id, children }) => (
  <h2
    id={id}
    className="mb-1 px-1 text-start text-xs font-medium tracking-wider text-text/50 uppercase"
  >
    {children}
  </h2>
);
