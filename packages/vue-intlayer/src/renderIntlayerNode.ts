import { getIntlayerNodePrototype } from '@intlayer/core/utils';
import type { ResolvedEditor } from '@intlayer/types/module_augmentation';
import { getCurrentInstance, markRaw, ref, type VNodeChild } from 'vue';

export type IntlayerNode<T = string> = ResolvedEditor<
  T & {
    raw: T; // primitive value (reactive)
    render: (props?: any) => VNodeChild; // component renderer
    value: T;
  },
  ((props?: any) => VNodeChild) & {
    // Functional component, rendered with `<node />`
    raw: T; // primitive value (reactive)
    render: (props?: any) => VNodeChild; // component renderer
    toString: () => string; // string interpolation
    value: T;
    use: (props?: any) => IntlayerNode<T>;
    __update: (next: IntlayerNode<T>) => void; // invoked by useIntlayer
  }
>;

export const renderIntlayerNode = <
  T, // Broadened to support arrays, numbers, objects, etc.
>({
  value,
  children,
  additionalProps = {},
}: {
  value: T;
  children: VNodeChild | ((props?: any) => VNodeChild);
  additionalProps?: Record<string, unknown>;
}): IntlayerNode<T> => {
  const rawRef = ref(value) as { value: T };

  /* We keep a *mutable* “currentRender” function.                  */
  /*     When the dictionary/locale changes, useIntlayer swaps it.      */
  let currentRender: (props?: any) => VNodeChild =
    typeof children === 'function'
      ? (props?: any) => (children as (props?: any) => VNodeChild)(props)
      : () => children;

  /* The component's `render` method uses both:                     */
  /*     – it *touches* `rawRef.value` so Vue tracks reactivity         */
  /*     – it delegates the actual markup to `currentRender()`          */
  const renderFn = (props?: any) => {
    /* touch rawRef so the component updates when the value changes */
    void rawRef.value;
    return currentRender(props);
  };

  // Create the node as a function (functional component)
  // This allows it to be used directly in templates as <node />.
  // Called outside a render (Unhead resolves `useHead` getters by calling the
  // functions they return), it gives its value: the editor selector VNode
  // would be walked and its async component hooks called without arguments
  const node = ((props: any) =>
    getCurrentInstance()
      ? renderFn(props)
      : rawRef.value) as unknown as IntlayerNode<T>;

  Object.assign(node, {
    /* component renderer */
    render: renderFn,

    /* string interpolation */
    toString: () => String(rawRef.value ?? ''),

    /* primitive coercion helpers */
    valueOf: () => rawRef.value,
    [Symbol.toPrimitive]: () => rawRef.value,

    /* JSON serialization - prevents circular reference errors */
    toJSON: () => rawRef.value,

    /* reactive getter/setter for the primitive value */
    get raw() {
      return rawRef.value;
    },
    set raw(val: T) {
      rawRef.value = val;
    },

    /* .value returns the primitive value */
    get value() {
      return rawRef.value;
    },

    /* .use returns a new node with customized renderer */
    use(props?: any) {
      return renderIntlayerNode({
        value: rawRef.value,
        children: () => currentRender(props),
        additionalProps,
      });
    },

    /* called by useIntlayer when the dictionary entry changes */
    __update(next: IntlayerNode<T>) {
      /* swap in the new renderer (locale-specific markup) */
      currentRender = next.render;
      /* update the primitive value – this *triggers* reactivity */
      (this as any).raw = next.raw;
    },

    ...additionalProps,
  });

  /* make sure Vue never tries to proxy the component object itself */
  /* serve the value's members (`node.toUpperCase()`), after the assignments */
  /* above so they never walk a Proxy in the prototype chain              */
  Object.setPrototypeOf(
    node,
    getIntlayerNodePrototype(value, Function.prototype)
  );

  return markRaw(node);
};
