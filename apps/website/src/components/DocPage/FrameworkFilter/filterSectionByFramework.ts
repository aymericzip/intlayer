/** The minimal shape of a navigation node the framework filter can walk. */
export type FrameworkFilterableNode<Node> = {
  default?: unknown;
  /** Framework keys this node applies to. If absent, inherits the parent's. */
  frameworks?: string[];
  subSections?: Record<string, Node>;
};

/** Matches keys a plain object enumerates before all others (array indices). */
const ARRAY_INDEX_KEY_PATTERN = /^(0|[1-9]\d*)$/;

/**
 * Lists a section's children so they can be promoted into its parent's map.
 *
 * Integer-like keys (`14`) are enumerated before every other key of a plain
 * object, so a promoted `14` would jump above the section it came from.
 * Prefixing them with the parent key (`nextjs-14`) keeps the declared order.
 *
 * @param parentKey - Key of the section whose children are promoted.
 * @param subSections - Children to promote.
 */
const getPromotedEntries = <Node>(
  parentKey: string,
  subSections: Record<string, Node>
): [string, Node][] =>
  Object.entries(subSections).map(([childKey, child]) => [
    ARRAY_INDEX_KEY_PATTERN.test(childKey)
      ? `${parentKey}-${childKey}`
      : childKey,
    child,
  ]);

/**
 * Recursively filters a section map, hiding nodes that don't match the active
 * framework filter. Sub-sections are also filtered.
 *
 * It uses contextual inheritance:
 * - If a node has the `frameworks` key, its visibility is determined solely by that field.
 * - If a node LACKS the `frameworks` key, it inherits the visibility state of its parent.
 * - If the parent is hidden, matching child nodes are "promoted" to the parent's level.
 *
 * @param section - Section map to filter.
 * @param filter - Selected framework ids, or `null` meaning "All".
 * @param isAlwaysVisible - Nodes kept whatever the filter (the displayed page).
 */
export const filterSectionByFramework = <
  Node extends FrameworkFilterableNode<Node>,
>(
  section: Record<string, Node>,
  filter: string[] | null,
  isAlwaysVisible: (node: Node) => boolean = () => false,
  parentMatches = true,
  depth = 0,
  inheritedFrameworks?: string[]
): Record<string, Node> => {
  if (!filter) return section;

  const resolvedEntries = Object.entries(section).flatMap(
    ([key, data]): [string, Node][] => {
      const sectionHasTags = !!data.frameworks;
      const matchesAll = data.frameworks?.includes('all') ?? false;
      const matchesExplicitly =
        filter?.every((f) => data.frameworks?.includes(f)) ?? false;
      const matches =
        isAlwaysVisible(data) ||
        (sectionHasTags ? matchesExplicitly || matchesAll : parentMatches);

      // Determine the framework tags to use (original or inherited)
      const currentFrameworks = sectionHasTags
        ? data.frameworks
        : inheritedFrameworks;

      // 1. Skip non-matching section, but promote its children that might match
      if (!matches) {
        return data.subSections
          ? getPromotedEntries(
              key,
              filterSectionByFramework(
                data.subSections,
                filter,
                isAlwaysVisible,
                false,
                depth + 1,
                currentFrameworks
              )
            )
          : [];
      }

      // 2. Filter subsections
      const filteredSubSections = data.subSections
        ? filterSectionByFramework(
            data.subSections,
            filter,
            isAlwaysVisible,
            true,
            depth + 1,
            currentFrameworks
          )
        : undefined;

      const hasVisibleContent =
        Boolean(data.default) ||
        (filteredSubSections && Object.keys(filteredSubSections).length > 0);

      if (!hasVisibleContent) return [];

      const dataWithFrameworks: Node = {
        ...data,
        frameworks: currentFrameworks,
        subSections: filteredSubSections,
      };

      // Rule A: Flatten categories with no content (promote matching children)
      // We only flatten if there is exactly ONE sub-section to avoid breaking multiple-item groups (like Releases)
      if (
        depth > 0 &&
        !data.default &&
        filteredSubSections &&
        Object.keys(filteredSubSections).length === 1
      ) {
        return getPromotedEntries(key, filteredSubSections);
      }

      // Rule B: When there is only the default and another single section, keep both at top level
      if (
        depth > 0 &&
        data.default &&
        filteredSubSections &&
        Object.keys(filteredSubSections).length === 1
      ) {
        return [
          [key, { ...dataWithFrameworks, subSections: undefined }],
          ...getPromotedEntries(key, filteredSubSections),
        ];
      }

      return [[key, dataWithFrameworks]];
    }
  );

  // Apply Rule C: If this section is the ONLY item shown in the category, unwrap its subsections to the top level:
  // - If it has no default content (like Backend), promote its subsections directly as siblings
  // - If it explicitly matches the framework and has default content, unwrap its subsections as siblings alongside itself
  const isOnlyItemShown = resolvedEntries.length === 1;

  if (depth > 0 && isOnlyItemShown) {
    const finalEntries = resolvedEntries.flatMap(([key, data]) => {
      const matchesExplicitly =
        filter?.every((f) => data.frameworks?.includes(f)) ?? false;

      if (data.subSections) {
        if (!data.default) {
          return getPromotedEntries(key, data.subSections);
        }

        if (matchesExplicitly) {
          return [
            [key, { ...data, subSections: undefined }],
            ...getPromotedEntries(key, data.subSections),
          ];
        }
      }

      return [[key, data]];
    });

    return Object.fromEntries(finalEntries);
  }

  return Object.fromEntries(resolvedEntries);
};
