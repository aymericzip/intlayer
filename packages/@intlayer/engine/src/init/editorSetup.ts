import { enableEditorInConfig } from './studio';
import { installMissingPackages } from './utils/installMissingPackages';

/** Local visual editor (server and interface), only used in development. */
export const VISUAL_EDITOR_PACKAGE_NAME = 'intlayer-editor';

/**
 * Sets up the local visual editor: installs `intlayer-editor` as a dev
 * dependency, at `version` when given, and enables the editor in the config.
 */
export const setupVisualEditor = async (
  rootDir: string,
  version?: string
): Promise<void> => {
  await installMissingPackages(rootDir, [VISUAL_EDITOR_PACKAGE_NAME], {
    version,
    isDev: true,
  });
  await enableEditorInConfig(rootDir);
};
