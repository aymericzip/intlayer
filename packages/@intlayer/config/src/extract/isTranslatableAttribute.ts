import { ATTRIBUTES_TO_EXTRACT } from './constants';

/**
 * Component props that carry identifiers, styling or behaviour rather than
 * copy, never extracted by {@link TranslatableAttributeOptions.componentProps}.
 */
const NON_TRANSLATABLE_PROPS = new Set<string>([
  'as',
  'className',
  'class',
  'color',
  'defaultValue',
  'form',
  'href',
  'htmlFor',
  'icon',
  'id',
  'key',
  'lang',
  'locale',
  'method',
  'mode',
  'name',
  'orientation',
  'path',
  'ref',
  'rel',
  'role',
  'side',
  'size',
  'slot',
  'src',
  'style',
  'target',
  'to',
  'type',
  'value',
  'variant',
]);

/**
 * Attributes, handlers and test hooks (`data-x`, `onClick`, `testId`), and
 * props named after an identifier or a style (`itemKey`, `iconClassName`).
 */
const NON_TRANSLATABLE_PROP_PATTERN =
  /^(?:data-|aria-|on[A-Z]|test)|(?:Id|Key|Url|Href|ClassName|Path|Icon|Variant|Size|Type|Mode|Color)$/;

/** At least two words of two letters or more: a sentence or label, not a token. */
const PROSE_PATTERN = /\p{L}{2,}\s+\S*\p{L}/u;

/** Options of {@link isTranslatableAttribute}. */
export type TranslatableAttributeOptions = {
  /** Attributes extracted on every element, on top of {@link ATTRIBUTES_TO_EXTRACT}. */
  attributes?: readonly string[];
  /**
   * Also extract the prose-like string props of components
   * (`<Setting description="Shown in the sidebar" />`).
   */
  componentProps?: boolean;
};

/** Whether a JSX element name designates a component (`Setting`, `Menu.Item`). */
const isComponentName = (elementName: string): boolean =>
  /^[A-Z]/.test(elementName) || elementName.includes('.');

/**
 * Whether the string value of an attribute is copy to extract: always for
 * {@link ATTRIBUTES_TO_EXTRACT} and the configured attributes, and with
 * `componentProps`, for a prose-like prop of a component.
 *
 * @param elementName - Element name as written (`input`, `Setting`, `Menu.Item`).
 */
export const isTranslatableAttribute = (
  elementName: string | undefined,
  attributeName: string,
  value: string,
  { attributes = [], componentProps = false }: TranslatableAttributeOptions = {}
): boolean => {
  if (
    (ATTRIBUTES_TO_EXTRACT as readonly string[]).includes(attributeName) ||
    attributes.includes(attributeName)
  ) {
    return true;
  }

  return (
    componentProps &&
    elementName !== undefined &&
    isComponentName(elementName) &&
    !NON_TRANSLATABLE_PROPS.has(attributeName) &&
    !NON_TRANSLATABLE_PROP_PATTERN.test(attributeName) &&
    PROSE_PATTERN.test(value)
  );
};
