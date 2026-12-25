import { editor } from '@intlayer/config/built';

let isServerRenderSelectable = false;

/**
 * Makes `toHTML()` add the editor selector on the server too.
 *
 * For a framework whose server HTML is final, such as Astro: no client render
 * adds the selector later, and the server cannot know that a page is opened in
 * the editor frame. The selector element is inert outside of it.
 */
export const enableServerContentSelector = (): void => {
  isServerRenderSelectable = true;
};

/** Whether the server render adds the editor selector. */
export const hasServerContentSelector = (): boolean =>
  isServerRenderSelectable &&
  Boolean(editor?.enabled) &&
  typeof window === 'undefined';
