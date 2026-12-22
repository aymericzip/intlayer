import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

/** A source file shown in the Code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  code: string;
};

/**
 * Reads a file of the app for the Code tab, once, when the module that lists
 * it loads. Resolve the path with `new URL('./file.ts', import.meta.url)`.
 */
export const readSource = (fileUrl: URL): SourceFile => {
  const filePath = fileURLToPath(fileUrl);

  return { name: basename(filePath), code: readFileSync(filePath, 'utf8') };
};
