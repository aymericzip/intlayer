import { ExternalLink } from '@intlayer/design-system/icons';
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

export type StudioViewProps = {
  /** Page of Studio, e.g. `projects#access-keys`. */
  page?: string;
  /** Control to point at, e.g. `create`. */
  highlight?: string;
};

/**
 * Interactive view of a Studio page (`<StudioView>` markdown tag), with sample
 * data. Its code is loaded when it gets close; the link to the real page is
 * readable without it. An unknown page renders nothing.
 */
export const StudioView: FC<StudioViewProps> = ({ page, highlight }) => {
  const windowRef = useRef<HTMLDivElement>(null);
  const isNear = useInView(windowRef, { once: true, margin: '400px 0px' });

  if (!isStudioViewPage(page)) return null;

  const isStory = isStoryPage(page);
  const skeleton = <WindowSkeleton className="h-full" />;

  return (
    <figure className="my-4 flex flex-col gap-3">
      <div
        ref={windowRef}
        className={cn(
          'w-full',
          isStory
            ? 'aspect-5/4 md:aspect-1440/860'
            : 'aspect-4/5 md:aspect-880/690'
        )}
      >
        {isNear ? (
          <Suspense fallback={skeleton}>
            <HighlightContext.Provider
              value={isHighlight(highlight) ? highlight : undefined}
            >
              {isStory ? (
                <StoryWindow page={page} />
              ) : (
                <GuideWindow initialPage={page} />
              )}
            </HighlightContext.Provider>
          </Suspense>
        ) : (
          skeleton
        )}
      </div>
      <figcaption className="text-center text-sm">
        <a
          href={`${Studio_Origin}${STUDIO_VIEW_PATHS[page]}`}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          {getDisplayedUrl(page)}
          <ExternalLink aria-hidden className="size-3" />
        </a>
      </figcaption>
    </figure>
  );
};
