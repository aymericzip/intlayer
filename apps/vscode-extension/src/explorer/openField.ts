import { window, workspace } from 'vscode';
import { prefix } from '../utils/logFunctions';
import {
  createDeclarationLinks,
  getRemoteDeclarationLinks,
} from '../utils/resolveDeclaration';
import type { DictionaryNode } from './dictionaryExplorer';

/** A field to open, in the file declaring it. */
export type FieldLocation = {
  node: Pick<DictionaryNode, 'key' | 'projectDir'>;
  fieldPath: string[];
  /** Declaring file, relative to the project; `undefined` when remote. */
  filePath: string | undefined;
};

/** Opens the file declaring a field, with the field selected. */
export const openField = async ({
  node: { key, projectDir },
  fieldPath,
  filePath,
}: FieldLocation): Promise<void> => {
  const [link] = filePath
    ? await createDeclarationLinks(projectDir, key, fieldPath, [filePath])
    : await getRemoteDeclarationLinks(projectDir, {
        dictionaryKey: key,
        fieldPath,
      });

  if (!link) {
    window.showWarningMessage(`${prefix}Could not open the source of ${key}.`);
    return;
  }

  await window.showTextDocument(
    await workspace.openTextDocument(link.targetUri),
    { selection: link.targetRange }
  );
};
