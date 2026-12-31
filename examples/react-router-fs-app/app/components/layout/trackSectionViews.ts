/** Sections already sent since the page loaded: each one counts once. */
const viewedSectionIds = new Set<string>();

/** Goal of a section: `importModes` → `section_import_modes_viewed`. */
const getSectionGoal = (sectionId: string): string =>
  `section_${sectionId.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}_viewed`;

/**
 * Tracks a goal the first time each section is scrolled into view. The funnels
 * of the Analytics page use them to show where visitors stop scrolling.
 *
 * @param sectionIds - `id` attributes of the sections, in the order of the page.
 * @param track - `track` of `useTracker`.
 * @returns Stops the tracking.
 */
export const trackSectionViews = (
  sectionIds: readonly string[],
  track: (goal: string) => void
): (() => void) => {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;

        observer.unobserve(target);

        if (viewedSectionIds.has(target.id)) continue;

        viewedSectionIds.add(target.id);
        track(getSectionGoal(target.id));
      }
    },
    // A section is viewed once it leaves the bottom quarter of the viewport
    { rootMargin: '0px 0px -25% 0px' }
  );

  const observeSections = (): void => {
    for (const sectionId of sectionIds) {
      const element = document.getElementById(sectionId);
      if (element) observer.observe(element);
    }
  };

  // Waits for the first scroll: goals sent before the analytics client has
  // loaded are lost
  window.addEventListener('scroll', observeSections, {
    once: true,
    passive: true,
  });

  return () => {
    window.removeEventListener('scroll', observeSections);
    observer.disconnect();
  };
};
