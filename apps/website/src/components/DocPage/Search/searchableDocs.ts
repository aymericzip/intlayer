import type { BlogMetadata, DocMetadata } from '@intlayer/docs';
import { getIntlayer, type LocalesValues } from 'intlayer';

/** Drops metadata entries that cannot be rendered nor linked. */
export const isValidDoc = (doc: DocMetadata): boolean => {
  try {
    if (!doc) return false;

    if (typeof doc.title !== 'string') {
      console.debug('Skipping doc without valid title:', doc.docKey);
      return false;
    }

    if (doc.description && typeof doc.description !== 'string') {
      console.debug('Skipping doc without valid description:', doc.docKey);
      return false;
    }

    if (typeof doc.url !== 'string') {
      console.debug('Skipping doc without valid url:', doc.docKey);
      return false;
    }

    return true;
  } catch (error) {
    console.debug('Error validating doc:', error);
    return false;
  }
};

/** Every searchable page (docs, blog posts, FAQ) for a locale. */
export const getSearchableDocs = async (
  locale: LocalesValues
): Promise<DocMetadata[]> => {
  const [docMetadata, blogMetadata, frequentQuestionMetadata] =
    await Promise.all([
      getIntlayer('doc-metadata', locale) as PromiseLike<DocMetadata[]>,
      getIntlayer('blog-metadata', locale) as PromiseLike<BlogMetadata[]>,
      getIntlayer('frequent-question-metadata', locale) as PromiseLike<
        DocMetadata[]
      >,
    ]);

  return [...docMetadata, ...blogMetadata, ...frequentQuestionMetadata].filter(
    isValidDoc
  );
};
