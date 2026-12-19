import { readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { parse } from '@babel/parser';
import type { NodePath, Scope } from '@babel/traverse';
import * as t from '@babel/types';
import {
  getDestructuredLocalName,
  getDestructuredLocalNames,
  getDestructuringInsertion,
} from '@intlayer/config/extract';
import { colorizePath, getAppLogger } from '@intlayer/config/logger';
import { runFormatCommand } from '@intlayer/engine/cli';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { SourceMap } from 'magic-string';
import {
  type EdgeWhitespace,
  extractBabelContentForComponents,
  type InsertionExpression,
  type SourceSelection,
} from './babelProcessor';
import {
  type ExistingIntlayerInfo,
  getContentScopeParent,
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
 * Whether a string literal is rendered as a JSX child, directly or behind a
 * ternary, logical operator or cast: `content.key` then renders as a node.
 * Anywhere else (attribute, call argument, concatenation, property) the code
 * around it expects a string, read through `.value`.
 */
const isInJsxNodeContext = (path: NodePath): boolean => {
  let current: NodePath | null = path.parentPath;

  while (
    current?.isConditionalExpression() ||
    current?.isLogicalExpression() ||
    current?.isParenthesizedExpression() ||
    current?.isTSAsExpression() ||
    current?.isTSSatisfiesExpression() ||
    current?.isTSNonNullExpression()
  ) {
    current = current.parentPath;
  }

  return (
    current?.isJSXExpressionContainer() === true &&
    !current.parentPath?.isJSXAttribute()
  );
};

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
 * Code to emit before and after an expression access to keep the whitespace of
 * the string it replaces: a concatenation in value position (`'in ' + link`
 * keeps its space), a fragment in a JSX child slot, where the access renders a
 * node.
 */
const getExpressionWhitespaceAffixes = (
  { leadingWhitespace, trailingWhitespace }: Partial<EdgeWhitespace>,
  isJsxNodeContext = false
): [prefix: string, suffix: string] => {
  if (!leadingWhitespace && !trailingWhitespace) return ['', ''];

  const leading = leadingWhitespace ? JSON.stringify(leadingWhitespace) : '';
  const trailing = trailingWhitespace ? JSON.stringify(trailingWhitespace) : '';

  return isJsxNodeContext
    ? [`<>${leading && `{${leading}}`}{`, `}${trailing && `{${trailing}}`}</>`]
    : [`(${leading && `${leading} + `}`, `${trailing && ` + ${trailing}`})`];
};

/** Wraps an expression access (see {@link getExpressionWhitespaceAffixes}). */
const wrapExpressionWhitespace = (
  expressionCode: string,
  edgeWhitespace: Partial<EdgeWhitespace>,
  isJsxNodeContext = false
): string => {
  const [prefix, suffix] = getExpressionWhitespaceAffixes(
    edgeWhitespace,
    isJsxNodeContext
  );

  return `${prefix}${expressionCode}${suffix}`;
};

type InsertionEditsParams = {
  /** Span replaced by the call. */
  start: number;
  end: number;
  /** Code emitted before the content access and after the closing `)`. */
  prefix: string;
  suffix: string;
  contentAccessCode: string;
  expressions: InsertionExpression[];
};

/**
 * Edits turning a text with expressions into `content.key({ name: expression })`.
 * The expressions stay in place, so the edits nested in them still apply.
 */
const getInsertionEdits = ({
  start,
  end,
  prefix,
  suffix,
  contentAccessCode,
  expressions,
}: InsertionEditsParams): TextEdit[] => {
  const edits: TextEdit[] = [];
  let cursor = start;

  expressions.forEach(({ name, node }, index) => {
    edits.push({
      start: cursor,
      end: node.start!,
      replacement: `${index === 0 ? `${prefix}${contentAccessCode}({ ` : ', '}${name}: `,
    });
    cursor = node.end!;
  });

  edits.push({ start: cursor, end, replacement: ` })${suffix}` });

  return edits;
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
    plugins: getParserPlugins(filePath, fileCode),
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
      current = getContentScopeParent(current);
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
      current = getContentScopeParent(current);
    }
    return 'useIntlayer';
  };

  /** Function (or Program) whose injected call provides the content of `path`. */
  const getProviderPath = (path: NodePath): NodePath | undefined => {
    for (
      let current: NodePath | null = path;
      current;
      current = getContentScopeParent(current)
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

  /**
   * Local name of each field per destructured content: the bound ones and the
   * ones to add to the pattern.
   */
  const destructuredNamesByProvider = new Map<
    NodePath,
    { bound: Map<string, string>; added: Map<string, string> }
  >();

  for (const { path, key } of replacements) {
    const providerPath = getProviderPath(path);
    const pattern =
      providerPath &&
      existingInfoCache.get(providerPath.node)?.objectPatternNode;

    if (!providerPath || !pattern) continue;

    let names = destructuredNamesByProvider.get(providerPath);
    if (!names) {
      names = { bound: getDestructuredLocalNames(pattern), added: new Map() };
      destructuredNamesByProvider.set(providerPath, names);
    }

    if (names.bound.has(key) || names.added.has(key)) continue;

    const addedNames = new Set(names.added.values());
    names.added.set(
      key,
      getDestructuredLocalName(
        key,
        (name) =>
          !addedNames.has(name) && isVariableNameFree(providerPath, name)
      )
    );
  }

  /** Variable holding the destructured field `key` at `path`. */
  const getDestructuredVariable = (path: NodePath, key: string): string => {
    const providerPath = getProviderPath(path);
    const names = providerPath && destructuredNamesByProvider.get(providerPath);

    return names?.bound.get(key) ?? names?.added.get(key) ?? key;
  };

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
    childrenToReplace,
    insertionExpressions = [],
    leadingWhitespace,
    trailingWhitespace,
  } of replacements) {
    const edgeWhitespace = { leadingWhitespace, trailingWhitespace };
    const existingInfo = getExistingInfoForPath(path);
    const hookType = getProvidingHookType(path);
    // When the existing call is destructured (e.g. `const { a } = getIntlayer(...)`),
    // new keys are added directly to that destructuring, so access them by variable.
    const varName = existingInfo?.variableName ?? getProvidingVarName(path);
    const isReadThroughAccessor = isModuleAccessorProvider(
      getProviderPath(path)
    );
    const contentAccessCode = existingInfo?.isDestructured
      ? getDestructuredVariable(path, key)
      : isReadThroughAccessor ||
          existingInfo?.isAccessor ||
          (usesSignalAccessor && hookType === 'useIntlayer')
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
    } else if (type === 'jsx-insertion' && childrenToReplace) {
      const start = childrenToReplace[0]?.start;
      const end = childrenToReplace[childrenToReplace.length - 1]?.end;

      if (start == null || end == null) continue;

      textEdits.push(
        ...getInsertionEdits({
          start,
          end,
          prefix: `${leadingWhitespace ? `{${JSON.stringify(leadingWhitespace)}}` : ''}{`,
          suffix: `}${trailingWhitespace ? `{${JSON.stringify(trailingWhitespace)}}` : ''}`,
          contentAccessCode,
          expressions: insertionExpressions,
        })
      );
    } else if (type === 'template-literal' && path.isTemplateLiteral()) {
      const start = path.node.start!;
      const end = path.node.end!;

      if (insertionExpressions.length > 0) {
        const [prefix, suffix] = getExpressionWhitespaceAffixes(edgeWhitespace);

        textEdits.push(
          ...getInsertionEdits({
            start,
            end,
            prefix,
            suffix,
            contentAccessCode,
            expressions: insertionExpressions,
          })
        );
      } else {
        textEdits.push({
          start,
          end,
          replacement: wrapExpressionWhitespace(
            `${contentAccessCode}${valueSuffix}`,
            edgeWhitespace
          ),
        });
      }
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
      const addedNames = destructuredNamesByProvider.get(componentPath)?.added;

      if (existingInfo.objectPatternNode && addedNames?.size) {
        const { position, code } = getDestructuringInsertion(
          existingInfo.objectPatternNode,
          addedNames
        );

        textEdits.push({ start: position, end: position, replacement: code });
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
        // The parentheses of `() => (expression)` belong to the function, not
        // to the expression. They are kept around the returned value, which
        // may start on a new line.
        const parenthesisStart = bodyPath.node.extra?.parenStart;
        const start =
          typeof parenthesisStart === 'number'
            ? parenthesisStart
            : bodyPath.node.start!;
        const end = componentPath.node.end!;

        textEdits.push(
          { start: end, end, replacement: `\n}` },
          {
            start,
            end: start,
            replacement: `{\n  const ${hookVarName} = ${hook}('${finalKey}');\n  return `,
          }
        );
      }
    }
  }

  const injectImport = (hookName: string, targetPackage: string) => {
    // Possibly from another entry (`next-intlayer/server`, `express-intlayer`)
    const isImported = ast.program.body.some(
      (statement) =>
        t.isImportDeclaration(statement) &&
        statement.importKind !== 'type' &&
        statement.specifiers.some(
          (specifier) =>
            specifier.local.name === hookName &&
            !(t.isImportSpecifier(specifier) && specifier.importKind === 'type')
        )
    );

    if (isImported) return;

    const packageImports = ast.program.body.filter(
      (statement): statement is t.ImportDeclaration =>
        t.isImportDeclaration(statement) &&
        statement.source.value === targetPackage &&
        statement.importKind !== 'type'
    );
    // `import * as x` and `import x` have no braces to add the hook to
    const existingImport = packageImports.find(({ specifiers }) =>
      specifiers.some((specifier) => t.isImportSpecifier(specifier))
    );

    if (!existingImport) {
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
      const importStart = existingImport.start!;
      const importCode = fileCode.slice(importStart, existingImport.end!);
      const closingBraceIndex = importCode.lastIndexOf('}');
      const isCommaNeeded = !importCode
        .slice(0, closingBraceIndex)
        .trim()
        .endsWith(',');

      textEdits.push({
        start: importStart + closingBraceIndex,
        end: importStart + closingBraceIndex,
        replacement: `${isCommaNeeded ? ', ' : ' '}${hookName} `,
      });
    }
  };

  if (needsUseIntlayer) injectImport('useIntlayer', effectivePackageName);

  if (needsGetIntlayer) injectImport('getIntlayer', 'intlayer');

  textEdits.sort((editA, editB) => {
    if (editB.start !== editA.start) return editB.start - editA.start;

    return editB.end - editA.end;
  });

  // Sorted from the end: each edit leaves the offsets before it unchanged
  const codeParts: string[] = [];
  let cursor = fileCode.length;

  for (const { start, end, replacement } of textEdits) {
    codeParts.push(fileCode.slice(end, cursor), replacement);
    cursor = start;
  }

  const formattedCode = `${fileCode.slice(0, cursor)}${codeParts.reverse().join('')}`;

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
