import type { NodeProps } from '@intlayer/core/interpreter';
import { getIntlayerNodePrototype } from '@intlayer/core/utils';
import type { ResolvedEditor } from '@intlayer/types/module_augmentation';
import { isValidElement, type PropsWithChildren, type ReactNode } from 'react';

/**
 * Content node returned by `useIntlayer`.
 *
 * Without the editor it is typed as its value (`"Hello" & { value: "Hello" }`)
 * so it can go straight into string props (`aria-label={content.title}`).
 * With the editor, it is a React node wrapping the editable selector, so
 * string props must use `.value`.
 */
export type IntlayerNode<
  T = NodeProps['children'],
  AdditionalProps = unknown,
> = ResolvedEditor<
  T & { value: T } & AdditionalProps,
  ReactNode & { value: T } & AdditionalProps
>;

type RenderIntlayerNodeProps<T> = PropsWithChildren<{
  value: T;
  children: ReactNode;
  additionalProps?: { [key: string]: any };
}>;

/**
 * Renders content as a React element that also behaves like its value
 * (`node.value`, `${node}`, `node.toUpperCase()`).
 *
 * The node is an element built on a shared prototype serving the value's
 * members, rather than a Proxy: React reads an element's fields many times
 * while reconciling, and a Proxy trap makes each read several times slower.
 *
 * @param props - The value, the rendered children and extra node members.
 * @returns The renderable node.
 */
export const renderIntlayerNode = <
  T, // Broadened to support arrays, numbers, objects, etc.
>({
  children,
  value,
  additionalProps,
}: RenderIntlayerNodeProps<T>): IntlayerNode<T> => {
  const isOwnWrapper = !isValidElement(children);
  const element = isOwnWrapper ? <>{children}</> : children;

  // A production element is a plain object, so the wrapper built here becomes
  // the node itself: copying it cost most of a string's transform. A caller's
  // element is left untouched, and development elements are frozen: those are
  // copied, all own descriptors included, so React 19 non-enumerable dev
  // properties (_debugStack, _debugTask, _debugInfo, ref) are kept. Fields
  // first, prototype last either way: set the other way round, each field would
  // first look for a setter along the prototype chain, through its Proxy.
  const node: Record<string, any> =
    isOwnWrapper && !Object.isFrozen(element)
      ? element
      : Object.defineProperties({}, Object.getOwnPropertyDescriptors(element));

  node.value = value;

  if (additionalProps) {
    Object.assign(node, additionalProps);
  }

  return Object.setPrototypeOf(node, getIntlayerNodePrototype(value));
};
