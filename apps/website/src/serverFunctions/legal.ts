import type { LegalKey } from '@intlayer/docs';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { parseMarkdown } from 'react-intlayer/markdown';

export const loadLegalContent = createServerFn()
  .validator((data: { locale: string; docKey: LegalKey }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: { locale, docKey } }) => {
    const { getLegal, getLegalMetadata } = await import('@intlayer/docs');

    const file = await getLegal(docKey, locale);
    const { title, description, keywords, updatedAt, createdAt } =
      await getLegalMetadata(docKey, locale);
    const fileParsed = parseMarkdown(file);

    return {
      file,
      fileParsed,
      title,
      description,
      keywords,
      updatedAt,
      createdAt,
    };
  });
