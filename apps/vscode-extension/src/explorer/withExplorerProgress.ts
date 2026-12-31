import { window } from 'vscode';

/** Identifiers of the views, as declared in package.json. */
export const EXPLORER_VIEWS = {
  projects: 'intlayer.projects',
  actions: 'intlayer.actions',
  activeFile: 'intlayer.activeFile',
  recentlyEdited: 'intlayer.recentlyEdited',
  missingTranslations: 'intlayer.missingTranslations',
  dictionaries: 'intlayer.dictionaries',
  notExtracted: 'intlayer.notExtracted',
  unusedContent: 'intlayer.unusedContent',
} as const;

type ExplorerViewId = (typeof EXPLORER_VIEWS)[keyof typeof EXPLORER_VIEWS];

/** Runs `task` with the progress bar of a view. */
export const withExplorerProgress = <Result>(
  task: () => Promise<Result>,
  viewId: ExplorerViewId = EXPLORER_VIEWS.dictionaries
): Thenable<Result> => window.withProgress({ location: { viewId } }, task);
