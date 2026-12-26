import { getIntlayerNodePrototype } from '@intlayer/core/utils';
import type { KeyPath } from '@intlayer/types/keyPath';
import { jsx, type RemixElement } from 'remix/component/jsx-runtime';

/** Custom element that makes its content selectable in the visual editor. */
const SELECTOR_TAG_NAME = 'intlayer-content-selector-wrapper';

/** Content a text comes from. */
type ContentLocation = {
  dictionaryKey?: string;
  keyPath?: KeyPath[];
};

/**
 * Renders a text as a selectable element. Used as a string (`${title}`, an
 * attribute, `title.trim()`), the element still behaves as its text.
 *
 * The props of a client entry are serialized: they get the text, since the
 * browser would receive a bare element where the component expects a string.
 * Only `children`, which is always rendered, keeps the element.
 *
 * @param text - Text of the content.
 * @param location - Dictionary and path of the content.
 */
export const createSelectorElement = (
  text: string,
  { dictionaryKey, keyPath }: ContentLocation
): RemixElement => {
  const element: RemixElement = Object.assign(
    Object.create(getIntlayerNodePrototype(text)),
    jsx(SELECTOR_TAG_NAME, {
      'key-path': JSON.stringify(keyPath ?? []),
      'dictionary-key': dictionaryKey ?? '',
      children: text,
    })
  );

  // Not enumerable: they must not be serialized with the element
  return Object.defineProperties(element, {
    value: { value: text },
    toJSON: {
      value: (propertyName: string) =>
        propertyName === 'children' ? element : text,
    },
  });
};
