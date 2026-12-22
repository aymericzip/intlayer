import { isEnabled } from '@intlayer/core/editor';
import type { NodeProps } from '@intlayer/core/interpreter';
import type { FunctionalComponent, HTMLAttributes } from 'preact';
import { useEffect, useState } from 'preact/hooks';

// JSX declaration for the Lit web component in Preact
declare module 'preact' {
  namespace JSX {
    interface IntrinsicElements {
      'intlayer-content-selector-wrapper': HTMLAttributes<HTMLElement> & {
        'key-path'?: string;
        'dictionary-key'?: string;
      };
    }
  }
}

export type ContentSelectorWrapperProps = NodeProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/**
 * Wraps the node in the editor selector element once mounted: the server is
 * never in the editor frame and rendered no wrapper, so hydration renders
 * the children alone first.
 */
const EditorContentSelector: FunctionalComponent<
  ContentSelectorWrapperProps
> = ({ children, dictionaryKey, keyPath }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- wrap after hydration
    setIsMounted(true);

    import('@intlayer/editor')
      .then(({ defineIntlayerElements }) => {
        defineIntlayerElements();
      })
      .catch(() => {});
  }, []);

  if (!isMounted) {
    return children;
  }

  return (
    <intlayer-content-selector-wrapper
      key-path={JSON.stringify(keyPath)}
      dictionary-key={dictionaryKey}
    >
      {children}
    </intlayer-content-selector-wrapper>
  );
};

export const ContentSelector: FunctionalComponent<
  ContentSelectorWrapperProps
> = (props) => {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled) {
    return props.children;
  }

  return <EditorContentSelector {...props} />;
};
