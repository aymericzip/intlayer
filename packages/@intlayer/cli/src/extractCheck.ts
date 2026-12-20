import { relative, resolve } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colorize,
  colorizePath,
  getAppLogger,
  v,
  x,
} from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { logConfigDetails } from '@intlayer/engine/cli';
import { buildExtractableFilesList } from '@intlayer/engine/utils';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { Dictionary } from '@intlayer/types/dictionary';

type ExtractCheckOptions = {
  files?: string[];
  configOptions?: GetConfigurationOptions;
};

/** Texts of one file the check reports. */
export type ExtractCheckIssue = { filePath: string; texts: string[] };

/**
 * Checks that the source and the dictionaries agree, without writing:
 * - with `compiler.saveComponents`, the components must hold no text left
 *   to extract;
 * - otherwise (extraction at build time), every text the compiler extracts
 *   must be declared in the source locale of its dictionary, so that
 *   `intlayer fill` translated it.
 *
 * @returns The files that do not pass; the process exits with code 1 if any.
 */
export const checkExtraction = async (
  options: ExtractCheckOptions = {}
): Promise<ExtractCheckIssue[]> => {
  const configuration = getConfiguration(options.configOptions);

  logConfigDetails(options.configOptions);

  const appLogger = getAppLogger(configuration);
  const { baseDir } = configuration.system;
  const { detectPackageName, extractContent, getUndeclaredTexts } =
    await import('@intlayer/babel');
  const packageName = detectPackageName(baseDir);
  const unmergedDictionaries = getUnmergedDictionaries(configuration) ?? {};
  const isSourceRewritten = configuration.compiler.saveComponents;
  const files =
    options.files && options.files.length > 0
      ? options.files.map((file) => resolve(baseDir, file))
      : buildExtractableFilesList(configuration);
  const issues: ExtractCheckIssue[] = [];

  for (const filePath of files) {
    let result: Awaited<ReturnType<typeof extractContent>>;

    try {
      result = await extractContent(filePath, packageName, {
        configuration,
        unmergedDictionaries,
        // Read only: no component, no dictionary is written
        declarationOnly: true,
        onExtract: () => undefined,
      });
    } catch (error) {
      appLogger(
        `${x} Could not check ${colorizePath(relative(baseDir, filePath))}: ${(error as Error).message}`,
        { level: 'error' }
      );
      issues.push({ filePath, texts: [] });
      continue;
    }

    const texts = Object.entries(result?.extractedContentMap ?? {}).flatMap(
      ([key, content]) =>
        isSourceRewritten
          ? Object.values(content)
          : getUndeclaredTexts(
              content,
              [unmergedDictionaries[key] ?? []].flat() as Dictionary[],
              configuration.internationalization.defaultLocale
            )
    );

    if (texts.length > 0) issues.push({ filePath, texts });
  }

  for (const { filePath, texts } of issues) {
    appLogger(
      `${x} ${colorizePath(relative(baseDir, filePath))}${texts
        .map(
          (text) => `\n    ${colorize(JSON.stringify(text), ANSIColors.GREY)}`
        )
        .join('')}`
    );
  }

  if (issues.length === 0) {
    appLogger(`${v} Source and dictionaries agree.`);
    return issues;
  }

  appLogger(
    isSourceRewritten
      ? `${issues.length} file(s) hold text left to extract. Run ${colorize('intlayer extract', ANSIColors.BLUE)}.`
      : `${issues.length} file(s) hold text missing from their dictionary. Build the project, then run ${colorize('intlayer fill', ANSIColors.BLUE)}.`,
    { level: 'error' }
  );
  process.exitCode = 1;

  return issues;
};
