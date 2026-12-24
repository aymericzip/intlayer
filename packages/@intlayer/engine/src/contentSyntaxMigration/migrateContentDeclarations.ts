import { readFile, writeFile } from 'node:fs/promises';
import { extname, relative, resolve } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import {
  colorize,
  colorizePath,
  type Logger,
  logger as defaultLogger,
  v,
  x,
} from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import {
  CONTENT_SYNTAX_MIGRATION_DOC_URL,
  V9_NODE_TYPE_KEY,
} from '@intlayer/core/messageFormat';
import fg from 'fast-glob';
import { convertV9JSONContent } from './convertV9JSONContent';
import { convertV9YamlContent } from './convertV9YamlContent';
import {
  findV9NodesInScript,
  type V9NodeLocation,
} from './findV9NodesInScript';

const JSON_EXTENSIONS = new Set(['.json', '.jsonc', '.json5']);
const YAML_EXTENSIONS = new Set(['.yaml', '.yml']);
const SCRIPT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
]);

/** Data files that may hold content: declarations and content rule files. */
const DATA_FILE_PATTERN = '**/*.{json,jsonc,json5,yaml,yml}';

/** Script declarations, whose v9 nodes are reported. */
const SCRIPT_DECLARATION_PATTERN = '**/*.content.{ts,tsx,js,jsx,mjs,cjs}';

/** Data files that never hold content. */
const IGNORED_DATA_FILES = [
  '**/package.json',
  '**/package-lock.json',
  '**/tsconfig*.json',
  '**/jsconfig*.json',
  '**/pnpm-lock.yaml',
  '**/pnpm-workspace.yaml',
];

export type MigrateContentDeclarationsOptions = {
  /** Report the files to convert without writing them. */
  dryRun?: boolean;
  /**
   * Files to migrate, absolute or relative to `baseDir`. Default: every data
   * file and `.content` script below `baseDir` (every workspace of a
   * monorepo), dependencies and build outputs excluded.
   */
  filePaths?: string[];
  /** Glob patterns, relative to `baseDir`, left out of the default search. */
  ignore?: string[];
  /** Logger of the messages. Default: the Intlayer logger. */
  logger?: Logger;
};

/** A v9 node of a script declaration, to rewrite by hand. */
export type V9ScriptNode = V9NodeLocation & {
  /** Absolute path of the file. */
  filePath: string;
};

export type MigrateContentDeclarationsResult = {
  /** Data files converted (or to convert, in a dry run), absolute paths. */
  convertedFilePaths: string[];
  /** Converted files printed again from their data: comments were lost. */
  reformattedFilePaths: string[];
  /** v9 nodes written by hand in script declarations: reported only. */
  scriptNodes: V9ScriptNode[];
};

/** Files below `baseDir` the migration reads. */
const listCandidateFiles = async (
  baseDir: string,
  ignore: string[]
): Promise<string[]> =>
  fg([DATA_FILE_PATTERN, SCRIPT_DECLARATION_PATTERN], {
    cwd: baseDir,
    absolute: true,
    ignore: [...EXCLUDED_PATHS, ...IGNORED_DATA_FILES, ...ignore],
  });

/** Converts the v9 nodes of a data file, `undefined` when it holds none. */
export const convertDataFile = (filePath: string, fileContent: string) => {
  const extension = extname(filePath).toLowerCase();

  if (JSON_EXTENSIONS.has(extension)) return convertV9JSONContent(fileContent);
  if (YAML_EXTENSIONS.has(extension)) return convertV9YamlContent(fileContent);
  return undefined;
};

/**
 * Migrates the content files of a project from the v9 content format
 * (`{ "nodeType": "translation", "translation": … }`) to the v10 syntax
 * (`{ "$t": … }`):
 *
 * - `.content.json` / `.jsonc` / `.json5` / `.yaml` / `.yml` declarations and
 *   content rule files are rewritten, comments and key order kept;
 * - hand-written v9 nodes of `.content.ts` / `.js` files are reported with
 *   their line, to rewrite with `t()`, `md()`…
 *
 * @param baseDir - Root of the project or of the monorepo.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Kept for `intlayer upgrade` as
 * long as it migrates these projects.
 */
export const migrateContentDeclarations = async (
  baseDir: string,
  options: MigrateContentDeclarationsOptions = {}
): Promise<MigrateContentDeclarationsResult> => {
  const { dryRun = false, ignore = [], logger = defaultLogger } = options;
  const filePaths = options.filePaths
    ? options.filePaths.map((filePath) => resolve(baseDir, filePath))
    : await listCandidateFiles(baseDir, ignore);
  // POSIX separators in the messages, whatever the platform
  const toDisplayPath = (filePath: string): string =>
    colorizePath(normalizePath(relative(baseDir, filePath)) || filePath);

  const result: MigrateContentDeclarationsResult = {
    convertedFilePaths: [],
    reformattedFilePaths: [],
    scriptNodes: [],
  };

  for (const filePath of filePaths) {
    const extension = extname(filePath).toLowerCase();
    let fileContent: string;

    try {
      fileContent = await readFile(filePath, 'utf8');
    } catch {
      continue;
    }

    // Cheap test before any parsing: most files do not hold the key
    if (!fileContent.includes(V9_NODE_TYPE_KEY)) continue;

    if (SCRIPT_EXTENSIONS.has(extension)) {
      for (const location of findV9NodesInScript(fileContent)) {
        result.scriptNodes.push({ ...location, filePath });
      }
      continue;
    }

    const converted = convertDataFile(filePath, fileContent);

    if (!converted || converted.fileContent === fileContent) continue;

    for (const error of converted.errors) {
      logger(`${x} ${toDisplayPath(filePath)}: ${error.message}`, {
        level: 'warn',
      });
    }

    result.convertedFilePaths.push(filePath);

    if (converted.isReformatted) result.reformattedFilePaths.push(filePath);

    if (!dryRun) await writeFile(filePath, converted.fileContent, 'utf8');

    logger(
      dryRun
        ? `Dry run: ${toDisplayPath(filePath)} would be converted to the v10 content syntax`
        : `${v} Converted ${toDisplayPath(filePath)} to the v10 content syntax`
    );

    if (converted.isReformatted) {
      logger(
        `${x} ${toDisplayPath(filePath)} was printed again from its data: its comments and layout could not be kept`,
        { level: 'warn' }
      );
    }
  }

  for (const { filePath, line, nodeType } of result.scriptNodes) {
    logger(
      `${x} ${toDisplayPath(`${filePath}:${line}`)} declares a v9 "${nodeType}" node by hand: write it with its function (${colorize('t()', ANSIColors.MAGENTA)}, ${colorize('md()', ANSIColors.MAGENTA)}…) or in the "$" syntax`,
      { level: 'warn' }
    );
  }

  const hasChanges =
    result.convertedFilePaths.length > 0 || result.scriptNodes.length > 0;

  if (!hasChanges) {
    logger(`${v} Content files already use the v10 content syntax`);
    return result;
  }

  logger(
    [
      'Content nodes now use the "$" syntax. Read',
      colorize(CONTENT_SYNTAX_MIGRATION_DOC_URL, ANSIColors.BLUE),
      'and review the changes with',
      colorize('git diff', ANSIColors.MAGENTA),
    ].join(' ')
  );

  return result;
};
