import { resolve } from 'node:path';
import { hasDeclarationExtension } from '@intlayer/config/utils';
import { getContentFileMatcher } from '@intlayer/engine/catalog';
import type { IntlayerConfig } from '@intlayer/types';

/** Tells whether a dictionary file, relative to the project, is in scope. */
export type ContentScope = (filePath: string | undefined) => boolean;

/**
 * Scope drawn by the `content` rules of a project. A build made before the
 * rules changed leaves dictionaries of `.content` files they no longer cover.
 *
 * Remote dictionaries, and files a custom plugin loads, follow no rule: they
 * are always in scope.
 */
export const createContentScope = async (
  configuration: IntlayerConfig
): Promise<ContentScope> => {
  const { getFileType } = await getContentFileMatcher(configuration);
  const { content, system } = configuration;

  return (filePath) =>
    !filePath ||
    !hasDeclarationExtension(filePath, content.rules) ||
    getFileType(resolve(system.baseDir, filePath)) !== undefined;
};
