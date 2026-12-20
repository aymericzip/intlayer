import { readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { extractComponentName, extractDictionaryKey } from '@intlayer/babel';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colorize,
  colorizeKey,
  colorizePath,
  logger,
  x,
} from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import {
  type ExplainedRuleMatch,
  explainContentRule,
} from '@intlayer/engine/contentRules';

export type ExplainConfigOptions = {
  configOptions?: GetConfigurationOptions;
};

const REJECTION_REASONS: Record<
  NonNullable<ExplainedRuleMatch['rejection']>,
  string
> = {
  'less-precise': 'less precise',
  'equally-precise': 'equally precise, declared earlier',
  fallback: 'the fallback rule applies last',
};

const formatMatch = ({ label, pattern, rejection }: ExplainedRuleMatch) =>
  rejection
    ? colorize(
        `  - ${label}: ${pattern} (${REJECTION_REASONS[rejection]})`,
        ANSIColors.GREY
      )
    : `  ${colorize('✓', ANSIColors.GREEN)} ${label}: ${colorize(pattern, ANSIColors.GREY_LIGHT)}`;

/**
 * `intlayer config explain <file>`: the content rule applied to a component
 * or a content file, the rules set aside and why, and where its content goes.
 */
export const explainConfig = async (
  file: string,
  options: ExplainConfigOptions = {}
) => {
  const configuration = getConfiguration(options.configOptions);
  const { baseDir } = configuration.system;
  const filePath = resolve(baseDir, file);
  let fileText: string;

  try {
    fileText = await readFile(filePath, 'utf8');
  } catch {
    logger(`${x} ${colorizePath(file)} not found`, { level: 'error' });
    process.exitCode = 1;
    return;
  }

  const explanation = await explainContentRule(filePath, configuration, {
    key: extractDictionaryKey(filePath, fileText, configuration),
    componentName: extractComponentName(filePath, fileText),
  });
  const lines = [
    `${colorizePath(relative(baseDir, filePath))} (${explanation.kind === 'component' ? 'component' : 'content file'})`,
    'Rules:',
    ...explanation.matches.map(formatMatch),
  ];

  if (explanation.kind === 'content') {
    lines.push(
      `Syntax: ${explanation.syntax}`,
      `Split into dictionaries: ${String(explanation.splitKeys)}`,
      ...(explanation.isReadOnly ? ['Read-only: never rewritten'] : [])
    );
  } else {
    lines.push(`Dictionary key: ${colorizeKey(explanation.key)}`);

    if (explanation.error) {
      lines.push(`${x} ${explanation.error}`);
    } else {
      lines.push(
        'Content written to:',
        ...explanation.contentFiles.map(
          ({ filePath: contentFilePath, locales }) =>
            `  ${colorizePath(relative(baseDir, contentFilePath))}${explanation.contentFiles.length > 1 ? ` (${locales.join(', ')})` : ''}`
        )
      );
    }
  }

  logger(lines.join('\n'));
};
