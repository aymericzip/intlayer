import { logger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { readV9Content } from '../contentSyntaxMigration/v9ContentReadLayer';
import { autoDecorateContent } from '../utils/autoDecorateContent';
import { resolveObjectPromises } from '../utils/resolveObjectPromises';

/**
 * Function to load, process the module and return the Intlayer Dictionary from the module file
 */
export const processContentDeclaration = async (
  contentDeclaration: Dictionary,
  configuration: IntlayerConfig
): Promise<Dictionary | undefined> => {
  try {
    const { filePath } = contentDeclaration;
    const resolvedContent = readV9Content(
      (await resolveObjectPromises(
        contentDeclaration.content
      )) as Dictionary['content'],
      filePath,
      configuration
    );

    const isAutoDecorateContentEnabled =
      contentDeclaration.contentAutoTransformation ??
      configuration.dictionary?.contentAutoTransformation ??
      false;

    const decoratedContent = isAutoDecorateContentEnabled
      ? autoDecorateContent(resolvedContent, isAutoDecorateContentEnabled)
      : resolvedContent;

    return {
      ...contentDeclaration,
      content: decoratedContent,
    } as Dictionary;
  } catch (error) {
    logger(error, {
      level: 'error',
    });
  }
};
