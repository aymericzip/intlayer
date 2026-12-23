import { getIntlayerNodePrototype } from '@intlayer/core/utils';
import type { ResolvedEditor } from '@intlayer/types/module_augmentation';
import { escapeHTMLText } from './utils/escapeHTML';

type IntlayerNodeMembers<T> = {
  raw: T;
  value: T;
  /** The text of the content, also with the visual editor on. */
  toString: () => string;
  valueOf: () => T;
  toJSON: () => T;
  /**
   * HTML to insert with `innerHTML`: the escaped text, or the rendered HTML of
   * a Markdown or HTML node. Inside the visual editor frame, it is wrapped in
   * the selector that makes the content editable.
   */
  toHTML: () => string;
  __update: (next: IntlayerNode<T>) => void;
};

/** Wraps the HTML of a node, such as in the selector of the visual editor. */
export type WrapHTML = (html: string) => string;

/**
 * Content node returned by `useIntlayer`.
 *
 * Without the editor it is typed as its value plus the node members, so it
 * can be used wherever a string is expected. With the editor it is not typed
 * as a string, so string usages go through `.value`. String coercion always
 * returns the text; `toHTML()` returns the HTML to insert, with the editor
 * selector inside the editor frame.
 */
export type IntlayerNode<T = string> = ResolvedEditor<
  T & IntlayerNodeMembers<T>,
  IntlayerNodeMembers<T>
>;

export const renderIntlayerNode = <
  T, // Broadened to support arrays, numbers, objects, etc.
>({
  value,
  children,
  wrapHTML,
  additionalProps = {},
}: {
  value: T;
  children?: any;
  /** Wraps the HTML returned by `toHTML()` (editor selector). */
  wrapHTML?: WrapHTML;
  additionalProps?: Record<string, unknown>;
  [key: string]: unknown;
}): IntlayerNode<T> => {
  let _value = value;

  // When children is a string that differs from value, it acts as a display
  // override. Otherwise toString/toPrimitive reflect the live _value so that
  // __update propagates.
  const displayOverride =
    typeof children === 'string' && children !== String(value ?? '')
      ? children
      : null;

  const node = {
    // Serves the value's members: `node.toUpperCase()`, `'trim' in node`
    __proto__: getIntlayerNodePrototype(value),

    toString: () => displayOverride ?? String(_value ?? ''),
    valueOf: () => _value,
    [Symbol.toPrimitive]: () => displayOverride ?? _value,
    toJSON: () => _value,
    toHTML: () => {
      const html = escapeHTMLText(displayOverride ?? String(_value ?? ''));

      return wrapHTML ? wrapHTML(html) : html;
    },

    get raw() {
      return _value;
    },
    set raw(value: T) {
      _value = value;
    },

    get value() {
      return _value;
    },

    __update(next: any) {
      _value = next?.raw ?? next?.value ?? next;
    },

    ...additionalProps,
  };

  return node as unknown as IntlayerNode<T>;
};

/**
 * `renderIntlayerNode` for a string value computed on its first read: for a
 * value costly to build, like compiled markdown, which displays as its source.
 * `toHTML()` returns the value itself, which is HTML.
 *
 * Until the value is replaced, the node displays `children`, either as an
 * override or because the value displays the same (`renderIntlayerNode` keeps
 * an override only when they differ), so displaying it computes nothing.
 *
 * @param props - The value's factory, the displayed string and extra members.
 * @returns The node.
 */
export const renderLazyIntlayerNode = ({
  getValue,
  children,
  wrapHTML,
  additionalProps = {},
}: {
  getValue: () => string;
  children: string;
  /** Wraps the value returned by `toHTML()` (editor selector). */
  wrapHTML?: WrapHTML;
  additionalProps?: Record<string, unknown>;
}): IntlayerNode<string> => {
  let hasValue = false;
  let currentValue: string | undefined;
  // `undefined` until the value is first replaced
  let displayOverride: string | null | undefined;

  const readValue = (): string | undefined => {
    if (!hasValue) {
      currentValue = getValue();
      hasValue = true;
    }

    return currentValue;
  };

  const replaceValue = (next: string | undefined): void => {
    // Decided against the value being replaced, as `renderIntlayerNode` does
    if (displayOverride === undefined) {
      displayOverride =
        children !== String(readValue() ?? '') ? children : null;
    }

    currentValue = next;
  };

  const node = {
    __proto__: getIntlayerNodePrototype(children),

    toString: () =>
      displayOverride === undefined
        ? children
        : (displayOverride ?? String(currentValue ?? '')),
    valueOf: readValue,
    [Symbol.toPrimitive]: () =>
      displayOverride === undefined
        ? children
        : (displayOverride ?? currentValue),
    toJSON: readValue,
    // The value is HTML already: inserted as is
    toHTML: () => {
      const html = String(readValue() ?? '');

      return wrapHTML ? wrapHTML(html) : html;
    },

    get raw() {
      return readValue();
    },
    set raw(value: string | undefined) {
      replaceValue(value);
    },

    get value() {
      return readValue();
    },

    __update(next: any) {
      replaceValue(next?.raw ?? next?.value ?? next);
    },

    ...additionalProps,
  };

  return node as unknown as IntlayerNode<string>;
};
