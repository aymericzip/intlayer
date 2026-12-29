import { relative, resolve } from 'node:path';
import {
  colon,
  colorizeKey,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { prepareIntlayer } from '@intlayer/engine/cli';
import { formatPath } from '@intlayer/engine/utils';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';

type ListContentDeclarationOptions = {
  configOptions?: GetConfigurationOptions;
  json?: boolean;
  absolute?: boolean;
};

/**
 * Lists the content declarations of a project.
 *
 * @param options - Project configuration and format of the paths.
 * @returns The key and the file path of each declaration, `Remote` without file.
 */
export const listContentDeclarationRows = async (
  options?: ListContentDeclarationOptions
) => {
  const config = getConfiguration(options?.configOptions);

  await prepareIntlayer(config);

  const unmergedDictionariesRecord = getUnmergedDictionaries(config);

  const { baseDir } = config.system;

  /** File paths are stored relative to the project, not to the process. */
  const formatDeclarationPath = (filePath: string | undefined): string => {
    if (!filePath) return 'Remote';

    const absolutePath = resolve(baseDir, filePath);

    return options?.absolute ? absolutePath : relative(baseDir, absolutePath);
  };

  const rows = Object.values(unmergedDictionariesRecord)
    .flat()
    .map((dictionary) => ({
      key: dictionary.key ?? '',
      path: formatDeclarationPath(dictionary.filePath),
    }));

  return rows;
};

export const listContentDeclaration = async (
  options?: ListContentDeclarationOptions
) => {
  const rows = await listContentDeclarationRows(options);

  if (options?.json) {
    console.log(JSON.stringify(rows));
    return;
  }

  const config = getConfiguration(options?.configOptions);
  const appLogger = getAppLogger(config);

  const lines = rows.map((row) =>
    [
      colon(` - ${colorizeKey(row.key)}`, {
        colSize: rows.map((row) => row.key.length),
        maxSize: 60,
      }),
      ' - ',
      formatPath(row.path),
    ].join('')
  );

  appLogger(`Content declaration files:`);

  lines.forEach((line) => {
    appLogger(line, {
      level: 'info',
    });
  });

  appLogger(`Total content declaration files: ${colorizeNumber(rows.length)}`);
};
