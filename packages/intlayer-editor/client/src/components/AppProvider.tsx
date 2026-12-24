import { ReactQueryProvider } from '@intlayer/design-system/providers';
import { Toaster } from '@intlayer/design-system/toaster';
import type { FunctionComponent } from 'preact';
import { EditorAuthProvider } from './EditorAuthProvider';

export const AppProvider: FunctionComponent = ({ children }) => (
  <ReactQueryProvider>
    <EditorAuthProvider>
      <Toaster />

      {children}
    </EditorAuthProvider>
  </ReactQueryProvider>
);
