import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { colorizePath, x } from '@intlayer/config/logger';
import { deepTransformNode, type Plugins } from '@intlayer/core/interpreter';
import type { FileContent } from '@intlayer/core/transpiler';
import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  formatNodeType,
  getNodeAttribute,
  getNodeContent,
  isNodeOfType,
} from '@intlayer/types/nodeType';

/**
 * Receives the content of a `file()` node instead of writing it to disk.
 * `filePath` is relative to the project base directory.
 */
export type ExternalFileHandler = (filePath: string, content: string) => void;

/**
 * Writes the content of a `file()` node to disk.
 */
const writeExternalFileToDisk: ExternalFileHandler = (
  filePath,
  fileContent
) => {
  try {
    const absoluteFilePath = join(process.cwd(), filePath);

    // Create the file directory if it doesn't exist
    const fileDirectory = dirname(absoluteFilePath);

    if (!existsSync(fileDirectory)) {
      mkdirSync(fileDirectory, { recursive: true });
    }

    // Write the file
    writeFileSync(absoluteFilePath, fileContent);
  } catch (error) {
    throw new Error(
      `${x} Error writing file to ${colorizePath(filePath)}: ${error}`
    );
  }
};

/**
 * Write file plugin: writes the content of a `file()` node to its file and
 * keeps the path only (`$content` and `$fixedPath` are computed).
 */
const getWriteFilePlugin = (onExternalFile: ExternalFileHandler): Plugins => ({
  id: 'write-file-plugin',
  canHandle: (node) => isNodeOfType(node, NodeTypes.FILE),
  transform: (node: FileContent) => {
    const fileContent = getNodeAttribute(node, 'content');
    const filePath = getNodeAttribute(node, 'fixedPath');

    if (typeof fileContent !== 'string') {
      throw new Error('File content must be a string');
    }

    if (typeof filePath !== 'string') {
      throw new Error('File path must be a string');
    }

    onExternalFile(filePath, fileContent);

    return formatNodeType(NodeTypes.FILE, getNodeContent(node, NodeTypes.FILE));
  },
});

/** Nodes whose attributes are all computed: only their value is written. */
const TEXT_NODE_TYPES = [
  NodeTypes.MARKDOWN,
  NodeTypes.INSERTION,
  NodeTypes.HTML,
] as const;

/**
 * Strips the computed attributes of the `md()`, `insert()` and `html()` nodes
 * (`$metadata`, `$fields`, `$tags`).
 */
const getComputedAttributesPlugin = (
  nodeType: (typeof TEXT_NODE_TYPES)[number]
): Plugins => ({
  id: `${nodeType}-file-plugin`,
  canHandle: (node) => isNodeOfType(node, nodeType),
  transform: (node, props, deepTransformNode) =>
    formatNodeType(
      nodeType,
      deepTransformNode(getNodeContent(node, nodeType), props)
    ),
});

/**
 * Process content declaration content
 *
 * Strips the attributes computed by the node functions (`$fields`, `$tags`,
 * `$metadata`, `$content`, `$fixedPath`): they are never written to a
 * content declaration file.
 *
 * And write external sources as file content if necessary. Pass
 * `onExternalFile` to collect them instead of writing them to disk.
 */
export const processContentDeclarationContent = async (
  dictionary: Dictionary,
  onExternalFile: ExternalFileHandler = writeExternalFileToDisk
) =>
  deepTransformNode(dictionary, {
    dictionaryKey: dictionary.key,
    keyPath: [],
    plugins: [
      getWriteFilePlugin(onExternalFile),
      ...TEXT_NODE_TYPES.map(getComputedAttributesPlugin),
    ],
    // The result is a declaration: `$$price` stays escaped
    keepEscapedFields: true,
  });
