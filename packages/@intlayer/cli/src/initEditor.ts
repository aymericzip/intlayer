import { setupVisualEditor } from '@intlayer/engine/cli';
import { resolveProjectRoot } from './init';
import { loadPrompts } from './loadPrompts';

/** Options of {@link initEditor}. */
export type InitEditorOptions = {
  /** Version to install `intlayer-editor` at (the running CLI version). */
  intlayerVersion?: string;
};

/** What to do once the editor is installed. */
export const EDITOR_NEXT_STEPS_MESSAGE =
  'Set `editor.applicationURL` to the URL of your app in your config, start your app, then run `intlayer editor start`. Guide: https://intlayer.org/doc/concept/editor';

/**
 * Sets up the local visual editor: installs `intlayer-editor`, enables the
 * editor in the config, then prints the next steps. Never prompts.
 */
export const initEditor = async (
  projectRoot?: string,
  options: InitEditorOptions = {}
): Promise<void> => {
  await setupVisualEditor(
    resolveProjectRoot(projectRoot),
    options.intlayerVersion
  );

  const p = await loadPrompts();

  p.log.info(EDITOR_NEXT_STEPS_MESSAGE);
};
