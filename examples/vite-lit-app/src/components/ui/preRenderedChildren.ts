/**
 * Pre-rendered children of the elements whose chunk loads after the page,
 * by tag name. `<showcase-app>` renders the page again over the pre-render:
 * an element not defined yet would render empty until its chunk loads.
 */
const preRenderedChildren = new Map<string, Node[]>();

/**
 * Takes the children of the pre-rendered elements of `root` that are not
 * defined yet, before the page renders again over them.
 */
export const takePreRenderedChildren = (root: ParentNode): void => {
  for (const element of root.querySelectorAll(':not(:defined)')) {
    // Kept with the outer undefined element, which holds its markup
    if (element.parentElement?.closest(':not(:defined)')) continue;

    preRenderedChildren.set(element.localName, [...element.childNodes]);
  }
};

/**
 * `ref` callback of a lazy element: shows its pre-rendered children until its
 * chunk defines it, so the content stays in place (the element clears them
 * on its first render).
 */
export const restorePreRenderedChildren = (element?: Element): void => {
  if (!element || customElements.get(element.localName)) return;

  const children = preRenderedChildren.get(element.localName);

  if (!children) return;

  preRenderedChildren.delete(element.localName);
  element.replaceChildren(...children);
};
