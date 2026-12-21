import { relative } from 'node:path';
import {
  detectPackageName,
  extractContent,
  type PackageName,
} from '@intlayer/babel';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { buildExtractableFilesList } from '@intlayer/engine/utils';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import { type Uri, window, workspace } from 'vscode';
import { resolveProjectDirOrPick } from '../utils/findProjectRoot';
import { getConfigurationOptions } from '../utils/getConfiguration';

export const extractCommand = async (resource?: Uri): Promise<void> => {
  // Resolve project root: prefer the resource URI, then the active editor, then ask the user.
  const projectDir = await resolveProjectDirOrPick(
    'Select the Intlayer project to extract from',
    { filePath: resource?.fsPath }
  );

  if (!projectDir) return;

  const configOptions: GetConfigurationOptions =
    await getConfigurationOptions(projectDir);
  const configuration = getConfiguration(configOptions);

  const { baseDir } = configuration.system;

  const packageName: PackageName = detectPackageName(baseDir);

  let filesToTransform: string[] = [];

  if (resource) {
    filesToTransform = [resource.fsPath];
  } else {
    // The files `intlayer extract` reads: the most precise rule decides
    const filePaths = buildExtractableFilesList(configuration);

    const activeFilePath = window.activeTextEditor?.document.uri.fsPath;

    const items = filePaths.map((filePath) => ({
      label: relative(baseDir, filePath),
      description: filePath,
      picked: filePath === activeFilePath,
    }));

    if (items.length === 0) {
      await window.showInformationMessage(
        'No transformable files found in the project.'
      );
      return;
    }

    const selected = await window.showQuickPick(items, {
      canPickMany: true,
      placeHolder: 'Select files to extract',
    });

    if (!selected || selected.length === 0) {
      return;
    }

    filesToTransform = selected
      .map((item) => item.description)
      .filter((desc): desc is string => !!desc);
  }

  if (filesToTransform.length === 0) {
    return;
  }

  const dirtyDocs = workspace.textDocuments.filter(
    (doc) => filesToTransform.includes(doc.uri.fsPath) && doc.isDirty
  );

  if (dirtyDocs.length > 0) {
    await Promise.all(dirtyDocs.map((doc) => doc.save()));
  }

  const unmergedDictionaries = getUnmergedDictionaries(configuration);
  let errorCount = 0;

  // Unsaved text of the active editor; other files are read from disk
  const activeDocument = window.activeTextEditor?.document;

  await Promise.all(
    filesToTransform.map(async (filePath) => {
      try {
        await extractContent(filePath, packageName, {
          unmergedDictionaries,
          configuration,
          code:
            activeDocument?.uri.fsPath === filePath
              ? activeDocument.getText()
              : undefined,
        });
      } catch (error) {
        errorCount++;
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Failed to extract ${filePath}: ${message}`);
      }
    })
  );

  if (errorCount > 0) {
    window.showWarningMessage(
      `Completed with ${errorCount} errors. Check the debug console for details.`
    );
  } else {
    await window.showInformationMessage(
      `Successfully extracted content from ${filesToTransform.length} files.`
    );
  }
};
