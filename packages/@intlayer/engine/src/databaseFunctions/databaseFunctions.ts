import { relative } from 'node:path';
import {
  DATABASE_TABLE_OPERATION_NAMES,
  normalizePath,
  RESERVED_DATABASE_EXPORT_NAMES,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { listDatabaseFunctionFiles } from './databaseFunctionFiles';
import {
  type DatabaseFunctionDeclaration,
  readDatabaseFunctions,
} from './readDatabaseFunctions';

const IDENTIFIER_EXPRESSION = /^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u;

/** Words JavaScript refuses as the name of an export. */
const JAVASCRIPT_RESERVED_WORDS = new Set(
  'arguments await break case catch class const continue debugger default delete do else enum eval export extends false finally for function if implements import in instanceof interface let new null package private protected public return static super switch this throw true try typeof var void while with yield'.split(
    ' '
  )
);

type DatabaseConfiguration = Pick<IntlayerConfig, 'database' | 'schemas'>;

/** Tables with a schema: `intlayer db push` reports the others. */
const getTableNames = ({ database, schemas }: DatabaseConfiguration) =>
  Object.keys(database?.tables ?? {}).filter((name) => schemas?.[name]);

/** A named export `@intlayer/db` takes from the project. */
export type DatabaseExportDeclaration = { key: string; isTable: boolean };

/**
 * Exports `@intlayer/db` takes from a project, sorted: its tables, and the
 * keys of its functions.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param databaseFunctions - Functions of the `.db` files.
 */
export const getDatabaseExports = (
  configuration: DatabaseConfiguration,
  databaseFunctions: DatabaseFunctionDeclaration[]
): DatabaseExportDeclaration[] => {
  const tableNames = new Set(getTableNames(configuration));

  return [
    ...new Set([...tableNames, ...databaseFunctions.map(({ key }) => key)]),
  ]
    .sort()
    .map((key) => ({ key, isTable: tableNames.has(key) }));
};

/**
 * Functions by key, in the order of {@link listDatabaseFunctions}.
 *
 * @param databaseFunctions - Functions of the `.db` files.
 */
export const groupDatabaseFunctions = (
  databaseFunctions: DatabaseFunctionDeclaration[]
): Map<string, DatabaseFunctionDeclaration[]> => {
  const functionsByKey = new Map<string, DatabaseFunctionDeclaration[]>();

  for (const databaseFunction of databaseFunctions) {
    functionsByKey.set(databaseFunction.key, [
      ...(functionsByKey.get(databaseFunction.key) ?? []),
      databaseFunction,
    ]);
  }

  return functionsByKey;
};

/**
 * Problems of the names of the functions and tables, one line each.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param databaseFunctions - Functions of the `.db` files.
 */
export const getDatabaseNameProblems = (
  configuration: DatabaseConfiguration & Pick<IntlayerConfig, 'system'>,
  databaseFunctions: DatabaseFunctionDeclaration[]
): string[] => {
  const functionsByKey = groupDatabaseFunctions(databaseFunctions);
  const formatFiles = (declarations: DatabaseFunctionDeclaration[] = []) =>
    declarations
      .map(({ filePath }) =>
        normalizePath(relative(configuration.system.baseDir, filePath))
      )
      .join(', ');

  return getDatabaseExports(configuration, databaseFunctions).flatMap(
    ({ key, isTable }) => {
      const functionsOfKey = functionsByKey.get(key) ?? [];
      const names = [...new Set(functionsOfKey.map(({ name }) => name))];
      const isExportable =
        IDENTIFIER_EXPRESSION.test(key) &&
        !JAVASCRIPT_RESERVED_WORDS.has(key) &&
        !RESERVED_DATABASE_EXPORT_NAMES.includes(key);

      return [
        ...(isExportable
          ? []
          : [
              `- ${key}: \`@intlayer/db\` cannot export this name, rename ${isTable ? 'the table' : `the key (${formatFiles(functionsOfKey)})`}`,
            ]),
        ...names.flatMap((name) => {
          const declarations = functionsOfKey.filter(
            (databaseFunction) => databaseFunction.name === name
          );

          if (declarations.length > 1) {
            return [
              `- ${key}.${name}: defined several times (${formatFiles(declarations)})`,
            ];
          }

          return name === 'then' ||
            (isTable && DATABASE_TABLE_OPERATION_NAMES.includes(name))
            ? [
                `- ${key}.${name}: name already taken, rename the function (${formatFiles(declarations)})`,
              ]
            : [];
        }),
      ];
    }
  );
};

/**
 * Lists the `query` and `mutation` functions of the `.db` files, sorted.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @throws When a key is not a string literal, or when `@intlayer/db` cannot
 * export a table or a function under its name.
 */
export const listDatabaseFunctions = async (
  configuration: IntlayerConfig
): Promise<DatabaseFunctionDeclaration[]> => {
  const filePaths = await listDatabaseFunctionFiles(configuration);
  const databaseFunctions = (
    await Promise.all(filePaths.map(readDatabaseFunctions))
  )
    .flat()
    .sort((first, second) =>
      `${first.key}.${first.name}` < `${second.key}.${second.name}` ? -1 : 1
    );
  const problems = getDatabaseNameProblems(configuration, databaseFunctions);

  if (problems.length > 0) {
    throw new Error(
      ['Invalid names in Intlayer Database:', ...problems].join('\n')
    );
  }

  return databaseFunctions;
};
