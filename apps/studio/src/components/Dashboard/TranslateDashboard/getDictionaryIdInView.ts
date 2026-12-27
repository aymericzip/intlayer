/**
 * `localId` of the dictionary at the top of the scrolled list. A row can stack
 * several dictionaries sharing a key, so the row in view is not enough: each
 * block carries the `localId` it edits in `data-dictionary-id`.
 *
 * @param scrollElement - Scroll container of the rows.
 */
export const getDictionaryIdInView = (
  scrollElement: HTMLElement
): string | undefined => {
  const { top: viewportTop } = scrollElement.getBoundingClientRect();

  const isBelowTop = (element: Element): boolean =>
    element.getBoundingClientRect().bottom > viewportTop;

  const rowInView = [...scrollElement.querySelectorAll('[data-index]')].find(
    isBelowTop
  );
  const blocks = [
    ...(rowInView?.querySelectorAll('[data-dictionary-id]') ?? []),
  ];

  // Only the bottom padding of the row can remain in view: keep its last block
  return (
    (blocks.find(isBelowTop) ?? blocks.at(-1))?.getAttribute(
      'data-dictionary-id'
    ) ?? undefined
  );
};
