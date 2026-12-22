import type { LocalesValues } from 'intlayer';
import { getShowcaseHead, type ShowcaseHead } from './getShowcaseHead';

/** Marks the tags written by {@link applyHead} and by the pre-render. */
export const HEAD_TAG_ATTRIBUTE = 'data-showcase-head';

/**
 * Writes the localized head of the page: `<html lang dir>`, the title and the
 * tags of `getHead` (the showcase, or the 404 page), in place of the previous
 * ones. The pre-rendered pages hold the same tags, so crawlers and the
 * browser agree.
 */
export const applyHead = (
  locale: LocalesValues,
  getHead: (locale: LocalesValues) => ShowcaseHead = getShowcaseHead
): void => {
  const { lang, dir, title, tags } = getHead(locale);
  const root = document.documentElement;

  root.lang = lang;
  root.dir = dir;
  document.title = title;

  for (const element of document.head.querySelectorAll(
    `[${HEAD_TAG_ATTRIBUTE}]`
  )) {
    element.remove();
  }

  const fragment = document.createDocumentFragment();

  for (const { tagName, attributes } of tags) {
    const element = document.createElement(tagName);

    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, value);
    }
    element.setAttribute(HEAD_TAG_ATTRIBUTE, '');
    fragment.append(element);
  }

  document.head.append(fragment);
};
