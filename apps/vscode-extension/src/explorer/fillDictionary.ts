import { fill } from '@intlayer/cli';
import { extractErrorMessage } from '@intlayer/config/utils';
import { window } from 'vscode';
import { getConfigurationOptions } from '../utils/getConfiguration';
import { prefix } from '../utils/logFunctions';
import { showFillResult } from '../utils/showFillResult';
import type { IntlayerTreeNode } from './dictionaryExplorer';
import { withExplorerProgress } from './withExplorerProgress';

/** Content declaration files of a tree node, relative to its project. */
const getNodeFilePaths = (node: IntlayerTreeNode | undefined): string[] => {
  if (node?.type === 'dictionary') return node.filePaths;
  if (node?.type === 'file') return [node.filePath];

  return [];
};

/** Fill the content declaration files of a tree dictionary or file node. */
export const fillDictionary = async (node?: IntlayerTreeNode) => {
  const filePaths = getNodeFilePaths(node);

  if (!node || filePaths.length === 0) {
    window.showWarningMessage(
      `${prefix}Fill is only available for dictionaries with a content file.`
    );
    return;
  }

  try {
    const fillResult = await withExplorerProgress(async () =>
      fill({
        configOptions: await getConfigurationOptions(node.projectDir),
        file: filePaths,
      })
    );

    await showFillResult(
      fillResult,
      'Fill',
      node.type === 'dictionary' ? node.key : filePaths.join(', ')
    );
  } catch (error) {
    await window.showErrorMessage(
      `${prefix}Fill failed: ${extractErrorMessage(error)}`
    );
  }
};
