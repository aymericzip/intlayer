import { readFile } from 'node:fs/promises';
import { parseFileContent, transpileTSToCJS } from '@intlayer/config/file';
import type { SyncContent } from '@intlayer/types/contentRule';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Copies messages out of the module that computed them.
 *
 * @throws When they hold something no message file can, such as a function.
 */
const toPlainMessages = (value: unknown, path: string[] = []): unknown => {
  if (Array.isArray(value)) {
    return value.map((item, index) =>
      toPlainMessages(item, [...path, String(index)])
    );
  }

  if (isObject(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, propertyValue]) => propertyValue !== undefined)
        .map(([key, propertyValue]) => [
          key,
          toPlainMessages(propertyValue, [...path, key]),
        ])
    );
  }

  if (value !== null && !/^(?:string|number|boolean)$/.test(typeof value)) {
    throw new TypeError(
      `\`${path.join('.')}\` is a ${typeof value}, not a message`
    );
  }

  return value;
};

/**
 * Messages of a module: its default export, or its only exported object
 * (`export const en = { … }`). Several exported objects are namespaces, as
 * read by `import * as messages`.
 */
const getExportedMessages = (
  moduleExports: unknown,
  isNamedExportKept: boolean
): unknown => {
  // The default export, or `module.exports`
  if (!isObject(moduleExports) || moduleExports['__esModule'] !== true) {
    return moduleExports;
  }

  if (Object.hasOwn(moduleExports, 'default')) return moduleExports['default'];

  const exportedObjects = Object.entries(moduleExports).filter(([, value]) =>
    isObject(value)
  );

  if (exportedObjects.length === 0) return undefined;

  return exportedObjects.length === 1 && !isNamedExportKept
    ? exportedObjects[0]![1]
    : Object.fromEntries(exportedObjects);
};

/**
 * Messages a JS or TS file exports. The file is run: its messages may be
 * imported from other files, or computed.
 *
 * @param options.isNamedExportKept - Read a single named export as a
 * namespace, as the deprecated sync plugins do. Default: `false`.
 * @throws When the file is malformed, or does not export an object.
 */
export const loadScriptMessages = async (
  filePath: string,
  { isNamedExportKept = false }: { isNamedExportKept?: boolean } = {}
): Promise<SyncContent> => {
  const code = await transpileTSToCJS(
    await readFile(filePath, 'utf8'),
    filePath,
    // Reported once, with the name of the file
    { logLevel: 'silent' }
  );
  const messages = getExportedMessages(
    code === undefined ? undefined : parseFileContent<unknown>(code),
    isNamedExportKept
  );

  if (!isObject(messages)) {
    throw new TypeError(
      'Expected an exported object of messages, such as `export default { … }`'
    );
  }

  return toPlainMessages(messages) as SyncContent;
};
