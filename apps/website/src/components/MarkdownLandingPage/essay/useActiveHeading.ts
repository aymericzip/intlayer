import { useEffect, useState } from 'react';
import { getActiveHeadingId } from './activeHeading';

/** Share of the screen above the line where a title counts as read. */
const READING_LINE = 0.34;

/** Id of the last title that passed the reading line while scrolling. */
export const useActiveHeading = (headingIds: readonly string[]): string => {
  const [activeId, setActiveId] = useState(headingIds[0] ?? '');
  const headingKey = headingIds.join(' ');

  useEffect(() => {
    const headings = headingKey
      .split(' ')
      .map((id) => document.getElementById(id))
      .filter((heading) => heading !== null);

    // Runs only when a title crosses the line, so it can measure them all
    const observer = new IntersectionObserver(
      () =>
        setActiveId(
          getActiveHeadingId(
            headings.map((heading) => ({
              id: heading.id,
              top: heading.getBoundingClientRect().top,
            })),
            window.innerHeight * READING_LINE
          )
        ),
      { rootMargin: `0px 0px -${(1 - READING_LINE) * 100}% 0px` }
    );

    for (const heading of headings) observer.observe(heading);

    return () => observer.disconnect();
  }, [headingKey]);

  return activeId;
};
