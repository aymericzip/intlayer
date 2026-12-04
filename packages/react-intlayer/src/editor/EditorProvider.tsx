import type { FC, PropsWithChildren } from 'react';
import { useEditor } from './useEditor';

export const EditorProvider: FC<PropsWithChildren> = ({ children }) => {
  useEditor();

  // Rendered without children: React < 18 rejects an `undefined` return
  return children ?? null;
};
