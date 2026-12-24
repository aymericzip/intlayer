import { Avatar } from '@intlayer/design-system/avatar';
import { Logo } from '@intlayer/design-system/logo';
import { cn } from '@intlayer/design-system/utils';
import {
  BookOpen,
  ChartNoAxesColumn,
  ChevronRight,
  Flag,
  FlaskConical,
  Folder,
  Globe,
  Image,
  LayoutDashboard,
  MessageSquare,
  PenTool,
  Search,
  Tag,
} from 'lucide-react';
import { type FC, memo, type PropsWithChildren, type ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';

export type StudioPage =
  | 'content'
  | 'editor'
  | 'translate'
  | 'flags'
  | 'experiments'
  | 'analytics';

const NAVIGATION = [
  { key: 'overview', Icon: LayoutDashboard },
  { key: 'editor', Icon: PenTool },
  { key: 'translate', Icon: Globe },
  { key: 'content', Icon: BookOpen },
  { key: 'tags', Icon: Tag },
  { key: 'assets', Icon: Image },
  { key: 'flags', Icon: Flag },
  { key: 'experiments', Icon: FlaskConical },
  { key: 'analytics', Icon: ChartNoAxesColumn },
  { key: 'project', Icon: Folder },
] as const;

type StudioFrameProps = PropsWithChildren<{
  activePage: StudioPage;
  /** Pages of the navigation that can be opened. */
  onNavigate?: Partial<Record<StudioPage, () => void>>;
  onToggleChat?: () => void;
  /** Side panel, slid in when defined. */
  panel?: ReactNode;
  /** Keeps the content readable beside the panel on phones. */
  isPanelNarrow?: boolean;
  /** Dialog over the whole window. */
  dialog?: ReactNode;
}>;

/**
 * Studio window laid out at a fixed size, then scaled to its container: it
 * keeps the proportions of an application at any width. Phones get a smaller
 * window, hence larger text.
 */
export const StudioFrame: FC<StudioFrameProps> = ({
  activePage,
  onNavigate = {},
  onToggleChat,
  panel,
  isPanelNarrow = false,
  dialog,
  children,
}) => {
  const { searchLabel, demoLabel, chatTitle, pageNames } =
    useIntlayer('studio-story-ui');

  return (
    <div
      role="group"
      aria-label={demoLabel.value}
      className="@container relative aspect-5/4 w-full overflow-hidden rounded-xl border border-text/10 bg-background shadow-lg select-none [--studio-width:520px] md:aspect-1440/860 md:rounded-2xl md:[--studio-width:960px]"
    >
      <div
        className="absolute top-0 left-0 flex aspect-5/4 w-(--studio-width) origin-top-left flex-col text-sm text-foreground md:aspect-1440/860"
        style={{ transform: 'scale(tan(atan2(100cqw, var(--studio-width))))' }}
      >
        <header className="flex h-12 shrink-0 items-center gap-3 border-b border-neutral/20 px-4 md:h-14">
          <Logo className="size-5 shrink-0" />
          <span className="flex items-center gap-1.5 text-muted-foreground md:ms-4">
            Acme
            <ChevronRight className="size-3.5 rtl:rotate-180" />
            <span className="font-medium text-foreground">Storefront</span>
          </span>
          <span className="ms-auto hidden h-8 w-56 items-center gap-2 rounded-xl bg-neutral/10 px-3 text-xs text-muted-foreground md:flex">
            <Search className="size-3.5" />
            {searchLabel}
          </span>
          <button
            type="button"
            aria-label={chatTitle.value}
            disabled={!onToggleChat}
            onClick={onToggleChat}
            className="-me-1 flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-text/10 disabled:pointer-events-none max-md:ms-auto"
          >
            <MessageSquare className="size-4" />
          </button>
          <Avatar fullname="Camille Laurent" size="sm" />
        </header>

        <div className="relative flex min-h-0 flex-1">
          <div className="hidden w-14 shrink-0 flex-col items-center gap-2 border-e border-neutral/20 py-4 md:flex">
            {NAVIGATION.map(({ key, Icon }) => {
              const open = onNavigate[key as StudioPage];
              const className = cn(
                'flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-300',
                key === activePage && 'bg-text/10 text-foreground'
              );

              return open ? (
                <button
                  key={key}
                  type="button"
                  aria-label={pageNames[key as StudioPage].value}
                  aria-current={key === activePage ? 'page' : undefined}
                  onClick={open}
                  className={cn(
                    className,
                    'cursor-pointer hover:bg-text/10 hover:text-foreground'
                  )}
                >
                  <Icon className="size-4" />
                </button>
              ) : (
                <span key={key} className={className}>
                  <Icon className="size-4" />
                </span>
              );
            })}
          </div>

          <div className="relative isolate min-w-0 flex-1">{children}</div>

          <div
            className={cn(
              // Phones slide it over the content, without any layout
              'w-(--panel-width) overflow-hidden bg-background transition-[width,translate,visibility] duration-500 ease-out motion-reduce:transition-none max-md:absolute max-md:inset-y-0 max-md:inset-e-0 max-md:shadow-lg',
              isPanelNarrow
                ? '[--panel-width:11rem] md:[--panel-width:18rem]'
                : '[--panel-width:18rem]',
              !panel &&
                'max-md:invisible max-md:translate-x-full md:w-0 max-md:rtl:-translate-x-full'
            )}
          >
            <div className="flex h-full w-(--panel-width) flex-col border-s border-neutral/20">
              {panel}
            </div>
          </div>
        </div>

        {dialog}
      </div>
    </div>
  );
};

type StudioViewProps = PropsWithChildren<{ isVisible: boolean }>;

/**
 * One page of Studio, faded in when it becomes the current one. A story renders
 * at every character typed, so the hidden pages wait until they are shown.
 */
export const StudioView: FC<StudioViewProps> = memo(
  ({ isVisible, children }) => (
    <div
      inert={!isVisible}
      className={cn(
        'absolute inset-0 flex flex-col transition-opacity duration-300 motion-reduce:transition-none',
        isVisible ? 'opacity-100' : 'opacity-0'
      )}
    >
      {children}
    </div>
  ),
  (previous, next) => !previous.isVisible && !next.isVisible
);
