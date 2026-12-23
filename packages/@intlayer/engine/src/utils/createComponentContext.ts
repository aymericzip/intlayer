import { REDACTED_SECRET, replaceSecrets } from './secrets';
import { stripCssClasses } from './stripCssClasses';

/**
 * Source characters kept per component (~8k tokens). The source is sent with
 * every translated chunk and locale, so larger files are truncated.
 */
export const MAX_COMPONENT_SOURCE_LENGTH = 30_000;

const TRUNCATION_MARKER = '\n/* … truncated */';

/** Source of a component, cleaned to be sent to the AI. */
export type CleanedComponentContext = {
  componentContext: {
    /** Component path, relative to the project root. */
    filePath: string;
    sourceCode: string;
  };
  /** Number of secrets redacted from the source. */
  secretCount: number;
};

/**
 * Prepares the source of a component as translation context: CSS classes are
 * stripped (no context, many tokens), secrets are redacted and large files
 * are truncated. Shared by `intlayer fill` and the Studio translations.
 *
 * @param filePath - The component path, relative to the project root.
 * @param rawSourceCode - The component source code.
 * @returns The component context, or `undefined` for an empty file.
 */
export const createComponentContext = (
  filePath: string,
  rawSourceCode: string
): CleanedComponentContext | undefined => {
  if (!rawSourceCode.trim()) return undefined;

  // Stripped before truncating, so more of the useful code fits
  const { text: sourceCode, secretCount } = replaceSecrets(
    stripCssClasses(rawSourceCode),
    () => REDACTED_SECRET
  );

  return {
    componentContext: {
      filePath,
      sourceCode:
        sourceCode.length > MAX_COMPONENT_SOURCE_LENGTH
          ? `${sourceCode.slice(0, MAX_COMPONENT_SOURCE_LENGTH)}${TRUNCATION_MARKER}`
          : sourceCode,
    },
    secretCount,
  };
};
