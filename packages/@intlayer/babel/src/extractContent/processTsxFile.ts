import { readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { parse } from '@babel/parser';
import _traverse, { type NodePath, type Scope } from '@babel/traverse';
import * as t from '@babel/types';
import { colorizePath, getAppLogger } from '@intlayer/config/logger';
import { runFormatCommand } from '@intlayer/engine/cli';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { SourceMap } from 'magic-string';
import {
  type EdgeWhitespace,
  extractBabelContentForComponents,
  type SourceSelection,
} from './babelProcessor';
import {
  type ExistingIntlayerInfo,
  getParserPlugins,
  NODE_INSERTION_PACKAGES,
  type PackageName,
  SERVER_CAPABLE_PACKAGES,
} from './utils';
import { createTextEditsSourceMap } from './utils/createTextEditsSourceMap';

export type TextEdit = {
  start: number;
  end: number;
  replacement: string;
};

/**
 * Returns true when a string literal sits inside a JSX child expression
 * container (i.e. a React node slot), meaning content.key renders as an
 * IntlayerNode and should NOT receive a .value suffix.
 * Returns false for attribute-value containers and non-JSX contexts.
 */
const isInJsxNodeContext = (path: NodePath): boolean => {
  let current: NodePath | null = path.parentPath;
  while (current) {
    if (current.isJSXExpressionContainer()) {
      return !current.parentPath?.isJSXAttribute();
    }
    if (current.isFunction() || current.isProgram()) return false;
    current = current.parentPath;
  }
  return false;
};

const traverse = (
  typeof _traverse === 'function' ? _traverse : (_traverse as any).default
) as typeof _traverse;

/**
 * Wraps a JSX child access with the whitespace its text rendered around it:
 * `Authenticated as <Email />` → `{content.authenticatedAs}{" "}<Email />`.
 */
const wrapJsxChildWhitespace = (
  jsxChildCode: string,
  { leadingWhitespace, trailingWhitespace }: Partial<EdgeWhitespace>
): string =>
  `${leadingWhitespace ? `{${JSON.stringify(leadingWhitespace)}}` : ''}${jsxChildCode}${trailingWhitespace ? `{${JSON.stringify(trailingWhitespace)}}` : ''}`;

/**
 * Wraps an expression access with the whitespace of the string it replaces,
 * as a concatenation in value position (`'in ' + link` keeps its space) and
 * as a fragment in a JSX child slot, where the access renders a node.
 */
const wrapExpressionWhitespace = (
  expressionCode: string,
  edgeWhitespace: Partial<EdgeWhitespace>,
  isJsxNodeContext = false
): string => {
  const { leadingWhitespace, trailingWhitespace } = edgeWhitespace;

  if (!leadingWhitespace && !trailingWhitespace) return expressionCode;

  if (isJsxNodeContext) {
    return `<>${wrapJsxChildWhitespace(`{${expressionCode}}`, edgeWhitespace)}</>`;
  }

  const operands = [
    leadingWhitespace ? JSON.stringify(leadingWhitespace) : undefined,
    expressionCode,
    trailingWhitespace ? JSON.stringify(trailingWhitespace) : undefined,
  ].filter((operand): operand is string => operand !== undefined);

  return `(${operands.join(' + ')})`;
};

/**
 * Processes a TSX/JSX/TS/JS file to extract content and inject Intlayer hooks/calls.
 */
export const processTsxFile = (
  filePath: string,
  componentKey: string,
  packageName: PackageName,
  configuration: IntlayerConfig,
  save: boolean = true,
  unmergedDictionaries: Record<string, unknown> = {},
  providedFileCode?: string,
  selection?: SourceSelection
): {
  extractedContent: Record<string, Record<string, string>>;
  modifiedCode: string;
  /** Source map from `modifiedCode` back to the source, built on demand. */
  createSourceMap: () => SourceMap | null;
} | null => {
  const fileCode = providedFileCode ?? readFileSync(filePath, 'utf-8');

  const ast = parse(fileCode, {
    sourceType: 'module',
    plugins: getParserPlugins(filePath),
  });

  const hasUseClient = ast.program.directives.some(
    (directive) => directive.value.value === 'use client'
  );

  const effectivePackageName =
    SERVER_CAPABLE_PACKAGES.has(packageName) && !hasUseClient
      ? `${packageName}/server`
      : packageName;

  // Angular exposes content via a reactive signal — access is `content().key`.
  // solid-intlayer now returns a Proxy that supports direct `content.key` access.
  const usesSignalAccessor = packageName === 'angular-intlayer';
  const existingKeys = new Set<string>();

  const {
    extractedContent,
    replacements,
    componentsNeedingHooks,
    componentKeyMap,
    componentPaths,
    hookMap,
    existingInfoByNode: existingInfoCache,
  } = extractBabelContentForComponents(
    ast,
    fileCode,
    existingKeys,
    componentKey,
    configuration,
    filePath,
    unmergedDictionaries,
    selection,
    { supportsNodeInsertion: NODE_INSERTION_PACKAGES.has(packageName) }
  );

  if (Object.keys(extractedContent).length === 0) return null;

  const textEdits: TextEdit[] = [];

  // Build a lookup map: component AST node → NodePath (O(1) access).
  // Existing-intlayer info comes pre-cached from the extraction pass.
  const componentNodeToPath = new Map<t.Node, NodePath>();
  for (const componentPath of componentPaths) {
    componentNodeToPath.set(componentPath.node, componentPath);
  }

  /**
   * Walks up the ancestor chain to find the nearest enclosing component's
   * existing Intlayer info (if any).
   */
  const getExistingInfoForPath = (
    path: NodePath
  ): ExistingIntlayerInfo | undefined => {
    let current: NodePath | null = path;
    while (current) {
      if (componentNodeToPath.has(current.node)) {
        const componentPath = componentNodeToPath.get(current.node)!;

        const existingInfo = existingInfoCache.get(current.node);
        if (existingInfo) {
          return existingInfo;
        }

        if (componentsNeedingHooks.has(componentPath)) {
          return undefined;
        }
      }
      current = current.parentPath;
    }
    return undefined;
  };

  const getProvidingHookType = (
    path: NodePath
  ): 'useIntlayer' | 'getIntlayer' => {
    let current: NodePath | null = path;
    while (current) {
      const componentPath = componentNodeToPath.get(current.node);

      if (componentPath) {
        const existingInfo = existingInfoCache.get(componentPath.node);

        if (existingInfo) {
          return existingInfo.hook;
        }

        if (componentsNeedingHooks.has(componentPath)) {
          return hookMap.get(componentPath.node) || 'useIntlayer';
        }
      }
      current = current.parentPath;
    }
    return 'useIntlayer';
  };

  /** Function (or Program) whose injected call provides the content of `path`. */
  const getProviderPath = (path: NodePath): NodePath | undefined => {
    for (
      let current: NodePath | null = path;
      current;
      current = current.parentPath
    ) {
      const componentPath = componentNodeToPath.get(current.node);

      if (
        componentPath &&
        (existingInfoCache.get(componentPath.node) ||
          componentsNeedingHooks.has(componentPath))
      )
        return componentPath;
    }

    return undefined;
  };

  /** Paths where each provider's variable will be read. */
  const accessPathsByProvider = new Map<NodePath, NodePath[]>();
  for (const { path } of replacements) {
    const providerPath = getProviderPath(path);
    if (!providerPath) continue;

    accessPathsByProvider.set(providerPath, [
      ...(accessPathsByProvider.get(providerPath) ?? []),
      path,
    ]);
  }

  /**
   * Whether `name` can hold the content in `providerPath`: not declared in or
   * above its scope (the declaration would shadow it), not an undeclared
   * global the code reads, and not redeclared in any scope between the
   * provider and a place it is read (`const content = await page.text()`
   * inside a loop would capture the access).
   */
  const isVariableNameFree = (
    providerPath: NodePath,
    name: string
  ): boolean => {
    const providerScope = providerPath.scope;

    if (providerScope.hasBinding(name) || providerScope.hasGlobal(name))
      return false;

    return (accessPathsByProvider.get(providerPath) ?? []).every(
      (accessPath) => {
        for (
          let scope: Scope | undefined = accessPath.scope;
          scope && scope !== providerScope;
          scope = scope.parent
        ) {
          if (scope.hasOwnBinding(name)) return false;
        }

        return true;
      }
    );
  };

  // `content` when free, so the usual output is unchanged
  const generatedVarNames = new Map<NodePath, string>();
  for (const componentPath of componentsNeedingHooks) {
    let varName = 'content';
    for (
      let counter = 1;
      !isVariableNameFree(componentPath, varName);
      counter++
    ) {
      varName = `content${counter}`;
    }
    generatedVarNames.set(componentPath, varName);
  }

  // An Astro frontmatter runs on each render, a module once per import
  const isModuleEvaluatedOnce = extname(filePath) !== '.astro';

  /**
   * Whether `providerPath` is the module, read through a generated accessor
   * (`const content = () => getIntlayer('key')`): a dictionary read once at
   * import would keep the locale of that moment after a locale switch.
   */
  const isModuleAccessorProvider = (
    providerPath: NodePath | undefined
  ): boolean =>
    isModuleEvaluatedOnce &&
    providerPath !== undefined &&
    providerPath.isProgram() &&
    (existingInfoCache.get(providerPath.node)?.isAccessor ?? true);

  /** Texts read once at import, which a locale switch does not update. */
  const frozenModuleTexts: string[] = [];

  /**
   * Turns `label: <access>` of an object evaluated at import into
   * `get label() { return <access>; }`, so each read follows the locale.
   *
   * @returns Whether the property could be turned into a getter.
   */
  const makeGetterOfProperty = (path: NodePath): boolean => {
    const propertyPath = path.parentPath;

    if (
      !propertyPath?.isObjectProperty() ||
      propertyPath.node.value !== path.node ||
      propertyPath.node.shorthand
    )
      return false;

    const { key, computed } = propertyPath.node;

    if (
      propertyPath.node.start == null ||
      key.end == null ||
      path.node.start == null ||
      path.node.end == null
    )
      return false;

    // `[name]: …` keeps its brackets: the edit starts after them
    const keyEnd = computed ? fileCode.indexOf(']', key.end) + 1 : key.end;

    textEdits.push(
      {
        start: propertyPath.node.start,
        end: propertyPath.node.start,
        replacement: 'get ',
      },
      { start: keyEnd, end: path.node.start, replacement: '() { return ' },
      { start: path.node.end, end: path.node.end, replacement: '; }' }
    );

    return true;
  };

  const getProvidingVarName = (path: NodePath): string => {
    const providerPath = getProviderPath(path);

    if (!providerPath) return 'content';

    return (
      existingInfoCache.get(providerPath.node)?.variableName ??
      generatedVarNames.get(providerPath) ??
      'content'
    );
  };

  for (const {
    path,
    key,
    type,
    variables,
    childrenToReplace,
    insertionExpressions,
    leadingWhitespace,
    trailingWhitespace,
  } of replacements) {
    const edgeWhitespace = { leadingWhitespace, trailingWhitespace };
    const existingInfo = getExistingInfoForPath(path);
    // When the existing call is destructured (e.g. `const { a } = getIntlayer(...)`),
    // new keys are added directly to that destructuring, so access them by name alone.
    const varName = existingInfo?.variableName ?? getProvidingVarName(path);
    const isReadThroughAccessor = isModuleAccessorProvider(
      getProviderPath(path)
    );
    const contentAccessCode = existingInfo?.isDestructured
      ? key
      : usesSignalAccessor || isReadThroughAccessor || existingInfo?.isAccessor
        ? `${varName}().${key}`
        : `${varName}.${key}`;

    // Evaluated at import, outside any function: only a getter stays live
    if (
      isReadThroughAccessor &&
      !path.getFunctionParent() &&
      !path.findParent((parentPath) => parentPath.isClassBody()) &&
      !makeGetterOfProperty(path) &&
      path.node.start != null &&
      path.node.end != null
    ) {
      frozenModuleTexts.push(
        fileCode.slice(path.node.start, path.node.end).replace(/\s+/g, ' ')
      );
    }
    const hookType = getProvidingHookType(path);
    const valueSuffix = hookType === 'getIntlayer' ? '' : '.value';

    if (type === 'jsx-text' && path.isJSXText()) {
      textEdits.push({
        start: path.node.start!,
        end: path.node.end!,
        replacement: wrapJsxChildWhitespace(
          `{${contentAccessCode}}`,
          edgeWhitespace
        ),
      });
    } else if (type === 'jsx-attribute' && path.isJSXAttribute()) {
      const valNode = path.node.value;

      if (valNode) {
        textEdits.push({
          start: valNode.start!,
          end: valNode.end!,
          replacement: `{${wrapExpressionWhitespace(`${contentAccessCode}${valueSuffix}`, edgeWhitespace)}}`,
        });
      }
    } else if (type === 'string-literal' && path.isStringLiteral()) {
      const isJsxNodeContext = isInJsxNodeContext(path);
      const suffix = isJsxNodeContext ? '' : valueSuffix;
      textEdits.push({
        start: path.node.start!,
        end: path.node.end!,
        replacement: wrapExpressionWhitespace(
          `${contentAccessCode}${suffix}`,
          edgeWhitespace,
          isJsxNodeContext
        ),
      });
    } else if (
      type === 'jsx-text-combined' &&
      childrenToReplace &&
      childrenToReplace.length > 0
    ) {
      const accessStr = wrapJsxChildWhitespace(
        `{${contentAccessCode}}`,
        edgeWhitespace
      );
      const firstChild = childrenToReplace[0];
      const lastChild = childrenToReplace[childrenToReplace.length - 1];
      if (
        !firstChild ||
        !lastChild ||
        firstChild.start == null ||
        lastChild.end == null
      )
        continue;
      const start = firstChild.start;
      const end = lastChild.end;
      textEdits.push({ start, end, replacement: accessStr });
    } else if (
      type === 'jsx-insertion' &&
      variables &&
      childrenToReplace &&
      childrenToReplace.length > 0
    ) {
      const objProps = variables
        .map((variableString) => {
          // Split on the first `:` only: the value may be a ternary
          const separatorIndex = variableString.indexOf(':');
          const key = variableString.slice(0, separatorIndex).trim();
          const variableValue = variableString.slice(separatorIndex + 1).trim();
          return `${key}: ${variableValue}`;
        })
        .join(', ');

      const firstChild = childrenToReplace[0];
      const lastChild = childrenToReplace[childrenToReplace.length - 1];
      if (
        !firstChild ||
        !lastChild ||
        firstChild.start == null ||
        lastChild.end == null
      )
        continue;
      if (insertionExpressions && insertionExpressions.length > 0) {
        // Rewrite the text around each expression and keep the expressions
        // in place, so the edits nested in them still apply
        let cursor = firstChild.start;

        const leadingCode = leadingWhitespace
          ? `{${JSON.stringify(leadingWhitespace)}}`
          : '';
        const trailingCode = trailingWhitespace
          ? `{${JSON.stringify(trailingWhitespace)}}`
          : '';

        insertionExpressions.forEach(({ name, node }, index) => {
          textEdits.push({
            start: cursor,
            end: node.start!,
            replacement: `${index === 0 ? `${leadingCode}{${contentAccessCode}({ ` : ', '}${name}: `,
          });
          cursor = node.end!;
        });

        textEdits.push({
          start: cursor,
          end: lastChild.end,
          replacement: ` })}${trailingCode}`,
        });
        continue;
      }

      const accessStr = wrapJsxChildWhitespace(
        `{${contentAccessCode}({ ${objProps} })}`,
        edgeWhitespace
      );
      const start = firstChild.start;
      const end = lastChild.end;
      textEdits.push({ start, end, replacement: accessStr });
    } else if (type === 'template-literal' && path.isTemplateLiteral()) {
      let replacement = `${contentAccessCode}`;

      if (variables && variables.length > 0) {
        const objProps = variables
          .map((variableString) => {
            const separatorIndex = variableString.indexOf(':');
            const key = variableString.slice(0, separatorIndex).trim();
            const variableValue = variableString
              .slice(separatorIndex + 1)
              .trim();
            return `${key}: ${variableValue}`;
          })
          .join(', ');
        replacement += `({ ${objProps} })`;
      } else {
        replacement += valueSuffix;
      }

      textEdits.push({
        start: path.node.start!,
        end: path.node.end!,
        replacement: wrapExpressionWhitespace(replacement, edgeWhitespace),
      });
    }
  }

  let needsUseIntlayer = false;
  let needsGetIntlayer = false;

  for (const componentPath of componentsNeedingHooks) {
    const finalKey = componentKeyMap.get(componentPath.node)!;
    const existingInfo = existingInfoCache.get(componentPath.node);

    if (existingInfo) {
      if (existingInfo.hook === 'useIntlayer') needsUseIntlayer = true;

      if (existingInfo.hook === 'getIntlayer') needsGetIntlayer = true;

      // When the existing call is destructured, inject any missing keys into
      // the destructuring pattern so they can be accessed by name directly.
      if (existingInfo.isDestructured && existingInfo.objectPatternNode) {
        const neededKeys = new Set<string>();

        for (const { path: rPath, key: rKey } of replacements) {
          let current: NodePath | null = rPath;

          while (current) {
            if (current.node === componentPath.node) {
              neededKeys.add(rKey);
              break;
            }
            current = current.parentPath;
          }
        }

        const missingKeys = [...neededKeys].filter(
          (key) => !existingInfo.existingDestructuredKeys.includes(key)
        );

        if (missingKeys.length > 0) {
          const { objectPatternNode } = existingInfo;
          // Insert right after the last property so the space/newline before
          // `}` is naturally preserved: `{ a }` → `{ a, b }`.
          const lastProp =
            objectPatternNode.properties[
              objectPatternNode.properties.length - 1
            ];
          if (lastProp?.end != null) {
            textEdits.push({
              start: lastProp.end,
              end: lastProp.end,
              replacement: `, ${missingKeys.join(', ')}`,
            });
          }
        }
      }
    } else {
      const hook = hookMap.get(componentPath.node) || 'useIntlayer';

      if (hook === 'useIntlayer') needsUseIntlayer = true;

      if (hook === 'getIntlayer') needsGetIntlayer = true;

      const hookVarName = generatedVarNames.get(componentPath) || 'content';
      // The module reads its dictionary on each access (see `isModuleAccessorProvider`)
      const hookCallCode = isModuleAccessorProvider(componentPath)
        ? `() => ${hook}('${finalKey}')`
        : `${hook}('${finalKey}')`;
      const hookStatementStr = `\n  const ${hookVarName} = ${hookCallCode};\n`;

      if (componentPath.isProgram()) {
        // Find the last import or directive to inject the getIntlayer call
        let insertPos = 0;
        if (componentPath.node.directives.length > 0) {
          const lastDirective =
            componentPath.node.directives[
              componentPath.node.directives.length - 1
            ];
          if (lastDirective?.end != null) {
            insertPos = lastDirective.end;
          }
        }
        for (const stmt of componentPath.node.body) {
          if (t.isImportDeclaration(stmt)) {
            insertPos = Math.max(insertPos, stmt.end!);
          }
        }

        if (insertPos === 0 && componentPath.node.body.length > 0) {
          const firstBodyStmt = componentPath.node.body[0];
          if (firstBodyStmt?.start != null) {
            insertPos = firstBodyStmt.start;
          }
        }

        textEdits.push({
          start: insertPos,
          end: insertPos,
          replacement: `\n${hookStatementStr}`,
        });
        continue;
      }

      const bodyPath = componentPath.get('body') as NodePath;

      if (bodyPath.isBlockStatement()) {
        textEdits.push({
          start: bodyPath.node.start! + 1,
          end: bodyPath.node.start! + 1,
          replacement: hookStatementStr,
        });
      } else if (bodyPath.isExpression()) {
        const start = bodyPath.node.start!;
        const end = bodyPath.node.end!;

        // Detect wrapping parentheses: `() => (expr)` — scan backward from
        // the expression start and forward from its end for matching `(` / `)`.
        let parenStart = -1;
        let parenEnd = -1;

        for (let i = start - 1; i >= 0; i--) {
          const char = fileCode[i];
          if (char === '(') {
            parenStart = i;
            break;
          }
          if (char !== ' ' && char !== '\n' && char !== '\r' && char !== '\t')
            break;
        }

        if (parenStart !== -1) {
          for (let i = end; i < fileCode.length; i++) {
            const char = fileCode[i];
            if (char === ')') {
              parenEnd = i;
              break;
            }
            if (char !== ' ' && char !== '\n' && char !== '\r' && char !== '\t')
              break;
          }
        }

        if (parenStart !== -1 && parenEnd !== -1) {
          // Replace the surrounding `(` … `)` with a block statement. We keep
          // the parentheses as `return (…)` to prevent automatic semicolon
          // insertion when the returned expression starts on a new line.
          textEdits.push({
            start: parenEnd,
            end: parenEnd + 1,
            replacement: `)\n}`,
          });
          textEdits.push({
            start: parenStart,
            end: parenStart + 1,
            replacement: `{\n  const ${hookVarName} = ${hook}('${finalKey}');\n  return (`,
          });
        } else {
          textEdits.push({
            start: end,
            end: end,
            replacement: `\n}`,
          });
          textEdits.push({
            start: start,
            end: start,
            replacement: `{\n  const ${hookVarName} = ${hook}('${finalKey}');\n  return `,
          });
        }
      }
    }
  }

  const injectImport = (hookName: string, targetPackage: string) => {
    let existingImportPath: NodePath<t.ImportDeclaration> | undefined;

    traverse(ast, {
      ImportDeclaration(path) {
        if (path.node.source.value === targetPackage) {
          existingImportPath = path;
          path.stop();
        }
      },
    });

    if (!existingImportPath) {
      const newImportStr = `import { ${hookName} } from '${targetPackage}';\n`;
      let insertPos = 0;

      if (ast.program.body.length > 0) {
        const firstBodyStmt = ast.program.body[0];
        if (firstBodyStmt?.start != null) {
          insertPos = firstBodyStmt.start;
        }
      } else if (ast.program.directives && ast.program.directives.length > 0) {
        const lastDirective =
          ast.program.directives[ast.program.directives.length - 1];
        if (lastDirective?.end != null) {
          insertPos = lastDirective.end;
        }

        if (fileCode[insertPos] === ';') insertPos++;

        textEdits.push({
          start: insertPos,
          end: insertPos,
          replacement: `\n${newImportStr}`,
        });
        return;
      }

      const firstBodyStmt = ast.program.body[0];
      if (
        insertPos === 0 ||
        (ast.program.body.length > 0 &&
          firstBodyStmt?.start != null &&
          insertPos === firstBodyStmt.start)
      ) {
        textEdits.push({
          start: insertPos,
          end: insertPos,
          replacement: newImportStr,
        });
      }
    } else {
      const existingSpecifiers = existingImportPath.node.specifiers;
      const missingImport = !existingSpecifiers.some(
        (specifier) =>
          t.isImportSpecifier(specifier) &&
          t.isIdentifier(specifier.imported) &&
          specifier.imported.name === hookName
      );

      if (missingImport) {
        const importCode = fileCode.slice(
          existingImportPath.node.start!,
          existingImportPath.node.end!
        );
        const closingBraceIndex = importCode.lastIndexOf('}');

        if (closingBraceIndex !== -1) {
          const isCommaNeeded = !importCode
            .slice(0, closingBraceIndex)
            .trim()
            .endsWith(',');
          const absolutePos =
            existingImportPath.node.start! + closingBraceIndex;
          const prefix = isCommaNeeded ? ', ' : ' ';
          textEdits.push({
            start: absolutePos,
            end: absolutePos,
            replacement: `${prefix}${hookName} `,
          });
        }
      }
    }
  };

  if (needsUseIntlayer) injectImport('useIntlayer', effectivePackageName);

  if (needsGetIntlayer) injectImport('getIntlayer', 'intlayer');

  textEdits.sort((editA, editB) => {
    if (editB.start !== editA.start) return editB.start - editA.start;

    return editB.end - editA.end;
  });

  let formattedCode = fileCode;

  for (const edit of textEdits) {
    formattedCode =
      formattedCode.slice(0, edit.start) +
      edit.replacement +
      formattedCode.slice(edit.end);
  }

  if (frozenModuleTexts.length > 0) {
    getAppLogger(configuration)(
      [
        `${colorizePath(filePath)}: ${frozenModuleTexts.length} text(s) evaluated at import keep the locale of that moment after a locale switch. Move them into a function, a component, or an object property:`,
        ...frozenModuleTexts.map(
          (text) => `  - ${text.length > 60 ? `${text.slice(0, 57)}...` : text}`
        ),
      ].join('\n'),
      { level: 'warn' }
    );
  }

  if (save) {
    writeFileSync(filePath, formattedCode);
    runFormatCommand(filePath, configuration);
  }

  return {
    extractedContent,
    modifiedCode: formattedCode,
    createSourceMap: () =>
      createTextEditsSourceMap(fileCode, textEdits, formattedCode, filePath),
  };
};
