import type { NodeProps } from '@intlayer/core/interpreter';
import { getIntlayerNodePrototype } from '@intlayer/core/utils';
import type { ResolvedEditor } from '@intlayer/types/module_augmentation';
import type { ParentProps } from 'solid-js';
import type { SolidElement } from './solidTypes';

/**
 * Content node returned by `useIntlayer`.
 *
 * Without the editor it is typed as its value (`"Hello" & { value: "Hello" }`)
 * so it can go straight into string props (`aria-label={content.title}`).
 * With the editor, it is an array of JSX elements wrapping the editable
 * selector, so string props must use `.value`.
 */
export type IntlayerNode<
  T = NodeProps['children'],
  AdditionalProps = unknown,
> = ResolvedEditor<
  T & { value: T } & AdditionalProps,
  SolidElement[] & { value: T } & AdditionalProps
>;

type RenderIntlayerNodeProps<T> = ParentProps<{
  value: T;
  children?: SolidElement;
  /**
   * Builds the rendered elements on first read, in place of `children`.
   *
   * Content is transformed eagerly in the hook's memo. Elements built there
   * would be created for every field, read or not: the server discards those
   * it never inserts, while the client, hydrating, looks for them in the page
   * and warns. Built on first read, they are created by whatever inserts them,
   * on both sides.
   */
  renderChildren?: () => SolidElement;
  additionalProps?: Record<string, unknown>;
}>;

type IntlayerNodeTarget<T> = SolidElement[] & {
  value: T;
  [key: string]: unknown;
};

export const renderIntlayerNode = <T,>({
  children,
  renderChildren,
  value,
  additionalProps,
}: RenderIntlayerNodeProps<T>): IntlayerNode<T> => {
  // Solid renders arrays, so wrap children in one and hang metadata off it.
  const target = [children] as IntlayerNodeTarget<T>;

  if (renderChildren) {
    Object.defineProperty(target, 0, {
      enumerable: true,
      configurable: true,
      get: () => {
        const renderedChildren = renderChildren();

        Object.defineProperty(target, 0, {
          value: renderedChildren,
          enumerable: true,
          configurable: true,
          writable: true,
        });

        return renderedChildren;
      },
    });
  }

  target.value = value;

  if (additionalProps) {
    for (const key in additionalProps) {
      target[key] = additionalProps[key];
    }
  }

  // Serves the value's members (`node.toUpperCase()`, `${node}`) while the
  // node stays a renderable array: array members come first
  Object.setPrototypeOf(
    target,
    getIntlayerNodePrototype(value, Array.prototype)
  );

  return target as unknown as IntlayerNode<T>;
};
