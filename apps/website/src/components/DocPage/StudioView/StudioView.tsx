import { ExternalLink } from '@intlayer/design-system/icons';
import { EnlargeButton, Expandable } from '@intlayer/design-system/modal';
import { Studio_Origin } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import { type FC, lazy, Suspense, useRef } from 'react';
import { WindowSkeleton } from '~/components/Skeleton/Skeleton';
import { useInView } from '~/motion';
import { HighlightContext } from './Highlighted';
import {
  getDisplayedUrl,
  isHighlight,
  isStoryPage,
  isStudioViewPage,
  STUDIO_VIEW_PATHS,
} from './studioPages';

const GuideWindow = lazy(() =>
  import('./GuideWindow').then((module) => ({ default: module.GuideWindow }))
);
const StoryWindow = lazy(() =>
  import('./StoryWindow').then((module) => ({ default: module.StoryWindow }))
);

type WindowKind = 'story' | 'guide';

const INLINE_SIZES: Record<WindowKind, string> = {
  story: 'aspect-5/4 w-full md:aspect-1440/860',
  guide: 'aspect-4/5 w-full md:aspect-880/690',
};

/** As large as the screen allows, its height being shared with the title bar. */
const EXPANDED_SIZES: Record<WindowKind, string> = {
  story:
    'aspect-5/4 w-[min(100vw-1.5rem,(100dvh-7rem)*1.25)] md:aspect-1440/860 md:w-[min(100vw-3rem,(100dvh-7rem)*1.674)]',
  guide:
    'aspect-3/5 w-[min(100vw-1.5rem,(100dvh-7rem)*0.6)] md:aspect-1200/750 md:w-[min(100vw-3rem,(100dvh-7rem)*1.6)]',
};

export type StudioViewProps = {
  /** Page of Studio, e.g. `projects#access-keys`. */
  page?: string;
  /** Control to point at, e.g. `create`. */
  highlight?: string;
};

/**
 * Interactive view of a Studio page (`<StudioView>` markdown tag), with sample
 * data. Its code is loaded when it gets close; the link to the real page is
 * readable without it, and a button enlarges the view in a modal. An unknown
 * page renders nothing.
 */
export const StudioView: FC<StudioViewProps> = ({ page, highlight }) => {
  const windowRef = useRef<HTMLDivElement>(null);
  const isNear = useInView(windowRef, { once: true, margin: '400px 0px' });

  if (!isStudioViewPage(page)) return null;

  const kind = isStoryPage(page) ? 'story' : 'guide';
  const skeleton = <WindowSkeleton className="h-full" />;

  const url = getDisplayedUrl(page);

  return (
    <Expandable
      label={url}
      title={
        // The window of a guide has its own address bar
        kind === 'story' && (
          <bdi dir="ltr" className="font-mono text-sm font-normal">
            {url}
          </bdi>
        )
      }
      panelClassName="w-auto max-w-none"
    >
      {({ isExpanded, expand }) => (
        <figure
          className={cn('flex flex-col', isExpanded ? 'm-0' : 'my-4 gap-3')}
        >
          <div
            ref={windowRef}
            className={isExpanded ? EXPANDED_SIZES[kind] : INLINE_SIZES[kind]}
          >
            {isNear ? (
              <Suspense fallback={skeleton}>
                <HighlightContext.Provider
                  value={isHighlight(highlight) ? highlight : undefined}
                >
                  {isStoryPage(page) ? (
                    <StoryWindow page={page} />
                  ) : (
                    <GuideWindow initialPage={page} isExpanded={isExpanded} />
                  )}
                </HighlightContext.Provider>
              </Suspense>
            ) : (
              skeleton
            )}
          </div>
          <figcaption
            className={cn(
              'flex items-center justify-between gap-3 text-sm',
              isExpanded && 'hidden'
            )}
          >
            <a
              href={`${Studio_Origin}${STUDIO_VIEW_PATHS[page]}`}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="inline-flex min-w-0 items-center gap-1.5 font-mono text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              <span className="truncate">{url}</span>
              <ExternalLink aria-hidden className="size-3 shrink-0" />
            </a>
            <EnlargeButton
              color="text"
              isHidden={isExpanded}
              onClick={expand}
            />
          </figcaption>
        </figure>
      )}
    </Expandable>
  );
};
