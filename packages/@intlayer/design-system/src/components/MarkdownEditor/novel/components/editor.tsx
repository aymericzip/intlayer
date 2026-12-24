import type { EditorProviderProps, JSONContent } from '@tiptap/react';
import { EditorProvider } from '@tiptap/react';
import type { FC, ReactNode, Ref } from 'react';
import { useState } from 'react';
import { createTunnel } from '../utils/createTunnel';
import { EditorCommandTunnelContext } from './editor-command';

export interface EditorProps {
  readonly children: ReactNode;
  readonly className?: string;
}

interface EditorRootProps {
  readonly children: ReactNode;
}

export const EditorRoot: FC<EditorRootProps> = ({ children }) => {
  const [tunnelInstance] = useState(createTunnel);

  return (
    <EditorCommandTunnelContext.Provider value={tunnelInstance}>
      {children}
    </EditorCommandTunnelContext.Provider>
  );
};

export type EditorContentProps = Omit<EditorProviderProps, 'content'> & {
  readonly children?: ReactNode;
  readonly className?: string;
  /**
   * Initial document. A plain string is parsed as markdown by the
   * `tiptap-markdown` extension; a `JSONContent` object is used as-is.
   */
  readonly initialContent?: JSONContent | string;
};

export const EditorContent: FC<
  EditorContentProps & { readonly ref?: Ref<HTMLDivElement> }
> = ({ className, children, initialContent, ref, ...rest }) => (
  <div ref={ref} className={className}>
    <EditorProvider {...rest} content={initialContent}>
      {children}
    </EditorProvider>
  </div>
);
