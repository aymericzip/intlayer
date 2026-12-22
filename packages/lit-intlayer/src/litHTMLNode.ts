import { getIntlayerNodePrototype } from '@intlayer/core/utils';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

/** Members every node built by {@link createLitHTMLNode} carries. */
export type LitHTMLNodeMembers = {
  /** Source string of the node (Markdown, HTML or text). */
  value: string;
  /** Same as `value`. */
  raw: string;
};

/**
 * Creates a Lit-renderable node from an HTML string or a Lit value.
 *
 * A string becomes an `unsafeHTML` directive result; a template result or an
 * array is copied. Lit renders the node as HTML, while string coercion
 * (`${node}`, `String(node)`) and the string members return `source`, for
 * editor tooling, serialization and HTML string components.
 *
 * @param content - HTML string, template result or array of Lit values.
 * @param source - Source string served by `.value`, `.raw` and `toString()`.
 * @param additionalProps - Extra members (`use`, `metadata`…).
 * @returns The renderable node.
 */
export const createLitHTMLNode = <AdditionalProps extends object = {}>(
  content: unknown,
  source: string,
  additionalProps?: AdditionalProps
): LitHTMLNodeMembers & AdditionalProps => {
  const result = typeof content === 'string' ? unsafeHTML(content) : content;

  // The directive result built here becomes the node itself. A caller's
  // template or array, or a frozen result, is copied instead
  const isOwnResult = typeof content === 'string' && !Object.isFrozen(result);
  const isArrayResult = Array.isArray(result);
  const node = Object.assign(
    isOwnResult
      ? (result as object)
      : isArrayResult
        ? [...result]
        : { ...(result as object) },
    additionalProps,
    {
      value: source,
      raw: source,
      [Symbol.iterator]: undefined,
      __update: () => {},
      isJSX: true,
    }
  );

  // Serves `${node}` and the string members from the source, after the
  // assignments above so they never walk a Proxy in the prototype chain
  return Object.setPrototypeOf(
    node,
    getIntlayerNodePrototype(
      source,
      isArrayResult ? Array.prototype : Object.prototype
    )
  );
};
