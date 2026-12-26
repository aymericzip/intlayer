import { editor } from '@intlayer/config/built';

let isServerRenderSelectable: (() => boolean) | undefined;

/**
 * Makes `toHTML()` add the editor selector on the server too.
 *
 * For a framework whose server HTML is final, such as Astro: no client render
 * adds the selector later. The selector element is inert outside the editor.
 *
 * @param isSelectable - Whether the page being rendered needs the selector.
 * Every page by default, for a server that cannot know that a page is opened
 * in the editor frame.
 */
export const enableServerContentSelector = (
  isSelectable: () => boolean = () => true
): void => {
  isServerRenderSelectable = isSelectable;
};

/** Whether the server render adds the editor selector. */
export const hasServerContentSelector = (): boolean =>
  isServerRenderSelectable !== undefined &&
  Boolean(editor?.enabled) &&
  typeof window === 'undefined' &&
  isServerRenderSelectable();
