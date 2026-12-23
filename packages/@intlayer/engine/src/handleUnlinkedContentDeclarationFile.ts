import type { IntlayerConfig } from '@intlayer/types/config';
import { handleContentDeclarationFilesChange } from './handleContentDeclarationFileChange';

/** Drops the declarations of a content file that was removed. */
export const handleUnlinkedContentDeclarationFile = (
  filePath: string,
  config: IntlayerConfig
): Promise<void> => handleContentDeclarationFilesChange([filePath], config);
