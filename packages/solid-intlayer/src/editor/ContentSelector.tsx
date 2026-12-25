import { isEnabled } from '@intlayer/core/editor';
import type { NodeProps } from '@intlayer/core/interpreter';
import { type Component, createSignal } from 'solid-js';
import { isSolidTwo, onMounted } from '../solidCompat';
import type { IntrinsicElementProps, SolidElement } from '../solidTypes';

export type ContentSelectorWrapperProps = NodeProps &
  Omit<IntrinsicElementProps<'div'>, 'children'> & {
    children?: SolidElement;
  };

/**
 * Attributes of the wrapper. Solid 1 sets unknown props of a custom element as
 * properties unless prefixed with `attr:`; Solid 2 dropped the namespace and
 * would render the prefix literally.
 */
const getWrapperAttributes = (
  props: ContentSelectorWrapperProps
): Record<string, string> => {
  const attributePrefix = isSolidTwo ? '' : 'attr:';

  return {
    [`${attributePrefix}key-path`]: JSON.stringify(props.keyPath),
    [`${attributePrefix}dictionary-key`]: props.dictionaryKey,
  };
};

/**
 * Wraps the node in the editor selector element, inside the editor frame only.
 *
 * The selector is added once mounted: the server is never in the editor frame
 * and rendered no wrapper, so hydration claims the children alone first. The
 * component tree is the same on the server and in and out of the frame: Solid
 * numbers the components by position, and a different depth would hide the
 * lazy modules preloaded for the children.
 */
const EditorContentSelector: Component<ContentSelectorWrapperProps> = (
  props
) => {
  const [isMounted, setIsMounted] = createSignal(false);

  onMounted(() => {
    if (isEnabled) setIsMounted(true);
  });

  return (
    <>
      {isMounted() ? (
        // oxlint-disable-next-line react/jsx-no-undef -- compiler built-in, auto-imported per Solid version
        <Dynamic
          component="intlayer-content-selector-wrapper"
          {...getWrapperAttributes(props)}
        >
          {props.children}
        </Dynamic>
      ) : (
        props.children
      )}
    </>
  );
};

export const ContentSelector: Component<ContentSelectorWrapperProps> = (
  props
) => {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false') {
    return props.children;
  }

  return <EditorContentSelector {...props} />;
};
