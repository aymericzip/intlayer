import { editor, studio } from '@intlayer/config/built';
import { createEditorClient } from './createEditorClient';
import type { EditorStateManager } from './EditorStateManager';

export { stopEditorClient } from './createEditorClient';

/**
 * Starts the editor client singleton with the built configuration of the
 * project. See {@link createEditorClient}.
 */
export const initEditorClient = (): EditorStateManager =>
  createEditorClient({ editor, studio });
