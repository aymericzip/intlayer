import { dirname, extname } from 'node:path';
import {
  detectComponentContent,
  detectExtractableContent,
  detectPackageName,
  type ExtractableContent,
  hasAngularClass,
} from '@intlayer/babel';
import type { TextDocument } from 'vscode';
import { excludeExtractedContent } from './excludeExtractedContent';
import { getDocumentCompilerTextFields } from './findCompilerTextTarget';
import { findProjectRoot } from './findProjectRoot';
import { getCachedConfig, isContentDeclarationFile } from './intlayerCache';
import { isDocumentInCodeDir } from './isDocumentInCodeDir';

/** JSX components, read by the Babel extractor itself. */
const JSX_EXTENSIONS = new Set(['.tsx', '.jsx']);

/** Angular class files, extracted with their templates. */
const ANGULAR_CLASS_EXTENSIONS = new Set(['.ts', '.mts']);

/**
 * Component files whose strings can be extracted one at a time: JSX, Vue,
 * Svelte, and Angular classes and templates.
 */
export const EXTRACTABLE_EXTENSIONS = new Set([
  ...JSX_EXTENSIONS,
  ...ANGULAR_CLASS_EXTENSIONS,
  '.vue',
  '.svelte',
  '.html',
]);

/**
 * The hardcoded strings of a component the extractor would move to a
 * dictionary, or `[]` when the document is not a component of an Intlayer
 * project configured with a `compiler.output`, or lies outside its
 * `content.codeDir` / inside its `content.excludedPath`.
 */
export const detectDocumentContent = async (
  document: TextDocument
): Promise<ExtractableContent[]> => {
  const filePath = document.uri.fsPath;
  const extension = extname(filePath).toLowerCase();

  if (!EXTRACTABLE_EXTENSIONS.has(extension)) return [];

  const fileCode = document.getText();

  // A plain TS module holds no component
  if (ANGULAR_CLASS_EXTENSIONS.has(extension) && !hasAngularClass(fileCode))
    return [];

  const projectDir = findProjectRoot(dirname(filePath));

  if (!projectDir) return [];

  const configuration = await getCachedConfig(projectDir);

  // Without `compiler.output` the extraction has nowhere to write
  if (!configuration.compiler?.output) return [];

  if (isContentDeclarationFile(filePath, configuration)) return [];

  // Test files, build output… (`content.excludedPath`) are not components
  if (!isDocumentInCodeDir(document, configuration)) return [];

  if (JSX_EXTENSIONS.has(extension))
    return detectExtractableContent(fileCode, filePath, configuration);

  return detectComponentContent(
    fileCode,
    filePath,
    detectPackageName(configuration.system.baseDir),
    configuration
  );
};

/**
 * The hardcoded strings of a component not extracted yet: the compiler
 * (`saveComponents: false`) leaves the strings it extracted in the source.
 */
export const detectUnextractedContent = async (
  document: TextDocument
): Promise<ExtractableContent[]> => {
  const detectedContent = await detectDocumentContent(document);
  const projectDir = findProjectRoot(dirname(document.uri.fsPath));

  if (detectedContent.length === 0 || !projectDir) return detectedContent;

  return excludeExtractedContent(
    detectedContent,
    await getDocumentCompilerTextFields(document, projectDir)
  );
};

/**
 * Whether the compiler of the document's project is on (`compiler.enabled`
 * `true` or `'build-only'`), i.e. whether it reads `intlayer-ignore` comments.
 */
export const isDocumentCompilerEnabled = async (
  document: TextDocument
): Promise<boolean> => {
  const projectDir = findProjectRoot(dirname(document.uri.fsPath));

  if (!projectDir) return false;

  const configuration = await getCachedConfig(projectDir);

  return Boolean(configuration.compiler?.enabled);
};
