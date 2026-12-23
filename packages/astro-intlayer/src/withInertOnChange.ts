import { type WithOnChange, withUnsubscribe } from 'vanilla-intlayer';

/** Nothing to stop: the server never subscribes. */
const unsubscribeNothing = (): void => {};

/**
 * Gives server-rendered content the `.onChange()` of its client counterpart.
 *
 * The locale cannot change during a server render, so the subscription never
 * fires; it only keeps the content shape identical on both sides of the
 * `astro-intlayer` entry.
 */
export const withInertOnChange = <T>(content: T): WithOnChange<T> => {
  // A selector can resolve to null or a primitive; only objects carry `.onChange`.
  if (content !== null && typeof content === 'object') {
    const contentWithOnChange = content as WithOnChange<T & object>;

    contentWithOnChange.onChange = () =>
      withUnsubscribe(contentWithOnChange, unsubscribeNothing);
  }

  return content as WithOnChange<T>;
};
