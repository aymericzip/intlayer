import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { getRouteApi } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEffect } from 'react';
import { useNumber } from 'react-intlayer/format';
import { useRevalidatedValue } from '~/hooks/useRevalidatedValue';
import { revalidateGithubStars } from '~/serverFunctions/githubStars';

const rootRoute = getRouteApi('__root__');

const compactFormat: Intl.NumberFormatOptions = {
  notation: 'compact',
  maximumFractionDigits: 1,
};

/** Count the first page load counts up from. */
const COUNT_UP_START = 99;

/**
 * Count last shown on screen. Kept outside React so the navbar remounted by a
 * client-side navigation resumes from it instead of counting up again — only
 * the first page load, and a later revalidation, animate.
 */
let lastDisplayedStars = COUNT_UP_START;

/**
 * Renders the Intlayer repository star count next to the navbar GitHub link,
 * counting up on the first page load.
 *
 * The initial count comes from the root route loader, so it is part of the
 * dehydrated router state by the time the navbar hydrates. Since that value is
 * baked into the prerendered HTML, `useRevalidatedValue` asks the server for
 * the current count once the page is idle; the server refreshes it every 6h.
 *
 * Renders nothing while GitHub could not be reached, so the link keeps its
 * icon-only layout.
 */
export const GithubStarCount: FC = () => {
  const { githubStars } = rootRoute.useLoaderData();
  const stars = useRevalidatedValue(githubStars, revalidateGithubStars);
  const format = useNumber();

  useEffect(() => {
    if (stars !== null) lastDisplayedStars = stars;
  }, [stars]);

  if (stars === null) {
    return <></>;
  }

  const formattedStars = format(stars, compactFormat);

  return (
    <strong className="relative inline-grid text-end text-xs leading-none tabular-nums">
      {/* Reserve the final label's width; screen readers get only the final count. */}
      <span
        className="invisible col-start-1 row-start-1 motion-reduce:visible"
        aria-hidden="true"
      >
        {formattedStars}
      </span>
      {/* Intermediate values such as 999 can be wider than a compact target (1K). */}
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">
        {format(stars, { useGrouping: false, maximumFractionDigits: 0 })}
      </span>
      <span className="sr-only">{formattedStars}</span>
      <span
        className="absolute inset-0 motion-reduce:hidden"
        aria-hidden="true"
      >
        <AnimatedNumber
          value={stars}
          startValue={lastDisplayedStars}
          format={(value) => format(Math.round(value), compactFormat)}
        />
      </span>
    </strong>
  );
};
