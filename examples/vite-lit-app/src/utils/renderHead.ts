import type { LocalesValues } from 'intlayer';
import { HEAD_TAG_ATTRIBUTE } from './applyHead';
import { getShowcaseHead, type ShowcaseHead } from './getShowcaseHead';

const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/**
 * The localized `<title>` and tags of the head (the showcase, or the 404
 * page), as HTML for the pre-render.
 */
export const renderHead = (
  locale: LocalesValues,
  getHead: (locale: LocalesValues) => ShowcaseHead = getShowcaseHead
): string => {
  const { title, tags } = getHead(locale);
  const tagsHtml = tags.map(({ tagName, attributes }) => {
    const attributesHtml = Object.entries(attributes)
      .map(([name, value]) => ` ${name}="${escapeHtml(value)}"`)
      .join('');

    return `<${tagName}${attributesHtml} ${HEAD_TAG_ATTRIBUTE}>`;
  });

  return [`<title>${escapeHtml(title)}</title>`, ...tagsHtml].join('\n    ');
};
