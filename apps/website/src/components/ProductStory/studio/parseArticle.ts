export type ArticleBlock =
  | { type: 'heading' | 'paragraph' | 'item'; text: string }
  | { type: 'image'; text: string; path: string };

const IMAGE_PATTERN = /^!\[([^\]]*)\]\(([^)]+)\)$/;

/**
 * Blocks of a short Markdown sample. An image still being typed is left out,
 * so its raw syntax never shows in the preview.
 *
 * @param source - Headings, paragraphs, images and list items, one per line.
 */
export const parseArticle = (source: string): ArticleBlock[] =>
  source.split('\n').flatMap((line): ArticleBlock[] => {
    const image = IMAGE_PATTERN.exec(line);

    if (image) return [{ type: 'image', text: image[1], path: image[2] }];
    if (line.trim() === '' || line.startsWith('!')) return [];
    if (line.startsWith('#')) {
      return [{ type: 'heading', text: line.slice(1).trimStart() }];
    }
    if (line.startsWith('-')) {
      return [{ type: 'item', text: line.slice(1).trimStart() }];
    }
    return [{ type: 'paragraph', text: line }];
  });
