import type { NodePath } from '@babel/core';
import type { Binding } from '@babel/traverse';
import type * as BabelTypes from '@babel/types';
import { collectTemplateFieldReads } from './angularTemplateFieldReads';
import {
  type ContentClassField,
  collectClassFieldReferences,
  getComponentDecoratorMetadata,
  getContentClassField,
  readComponentTemplateSources,
} from './classFieldContent';
import {
  CHAINABLE_RUNTIME_METHOD_NAMES,
  PROMISE_THEN_PROPERTY_NAME,
  SUBSCRIPTION_METHOD_NAME,
} from './nativeCallers';
import {
  type OpaqueFieldOccurrence,
  type PruneContext,
  recordFieldUsage,
} from './pruneContext';
import {
  getInvokedCallPath,
  getMemberRead,
  isTestOnlyUse,
  type MemberRead,
  readStaticPropertyKey,
  resolveContentRoot,
  resolveFunction,
  skipTransparentWrappers,
} from './staticAstReaders';

/** Component (`Welcome`) or hook (`useWelcome`) name, as React Compiler infers them. */
const COMPONENT_OR_HOOK_NAME_REGEX = /^(?:[A-Z]|use[A-Z0-9])/;

/** Wrappers whose function argument React Compiler compiles as a component. */
const COMPONENT_WRAPPER_NAMES = new Set(['memo', 'forwardRef']);

/** Name a function is declared or bound under, if any. */
const getFunctionName = (
  babelTypes: typeof BabelTypes,
  functionPath: NodePath<BabelTypes.Function>
): string | undefined => {
  const functionNode = functionPath.node;

  if (
    (babelTypes.isFunctionDeclaration(functionNode) ||
      babelTypes.isFunctionExpression(functionNode)) &&
    functionNode.id
  ) {
    return functionNode.id.name;
  }

  const parentNode = functionPath.parent;

  if (
    babelTypes.isVariableDeclarator(parentNode) &&
    babelTypes.isIdentifier(parentNode.id)
  ) {
    return parentNode.id.name;
  }

  return undefined;
};

/** Whether a function is passed to `memo(…)` / `forwardRef(…)`. */
const isWrappedAsComponent = (
  babelTypes: typeof BabelTypes,
  functionPath: NodePath<BabelTypes.Function>
): boolean => {
  const parentNode = functionPath.parent;
  if (!babelTypes.isCallExpression(parentNode)) return false;

  const callee = parentNode.callee;
  const calleeName = babelTypes.isIdentifier(callee)
    ? callee.name
    : babelTypes.isMemberExpression(callee) &&
        babelTypes.isIdentifier(callee.property)
      ? callee.property.name
      : undefined;

  return calleeName !== undefined && COMPONENT_WRAPPER_NAMES.has(calleeName);
};

/**
 * Whether a node sits inside a function React Compiler would compile: a
 * component or hook by name, or a function wrapped in `memo` / `forwardRef`.
 */
export const isInsideComponentOrHook = (
  babelTypes: typeof BabelTypes,
  path: NodePath<BabelTypes.Node>
): boolean => {
  for (
    let functionPath = path.getFunctionParent();
    functionPath;
    functionPath = functionPath.parentPath?.getFunctionParent() ?? null
  ) {
    const functionName = getFunctionName(babelTypes, functionPath);

    if (functionName && COMPONENT_OR_HOOK_NAME_REGEX.test(functionName)) {
      return true;
    }

    if (isWrappedAsComponent(babelTypes, functionPath)) return true;
  }

  return false;
};

/**
 * Only follow a literal array mapped by an inline arrow. A third parameter,
 * rest parameter or regular function's `arguments` can expose the whole array.
 */
const getInlineMapCall = (
  babelTypes: typeof BabelTypes,
  arrayPath: NodePath<BabelTypes.Node>
): NodePath<BabelTypes.CallExpression> | undefined => {
  const memberRead = getMemberRead(babelTypes, arrayPath);
  if (memberRead?.fieldName !== 'map') return;

  const callPath = getInvokedCallPath(memberRead.memberPath);
  if (!callPath?.isCallExpression() || callPath.node.arguments.length !== 1) {
    return;
  }

  const [callback] = callPath.get('arguments');
  if (
    callback?.isArrowFunctionExpression() &&
    callback.node.params.length <= 2 &&
    !callback.get('params').some((parameter) => parameter.isRestElement())
  ) {
    return callPath;
  }
};

/**
 * Whether a selector argument is `{ metadataOnly: true }`, or a function
 * returning it (`() => ({ metadataOnly: true })`).
 */
const isMetadataOnlyRead = (
  babelTypes: typeof BabelTypes,
  selectorNode: BabelTypes.Node | null | undefined
): boolean => {
  const selectorObject =
    babelTypes.isArrowFunctionExpression(selectorNode) &&
    selectorNode.params.length === 0
      ? selectorNode.body
      : selectorNode;

  return (
    babelTypes.isObjectExpression(selectorObject) &&
    selectorObject.properties.some(
      (property) =>
        babelTypes.isObjectProperty(property) &&
        !property.computed &&
        babelTypes.isIdentifier(property.key, { name: 'metadataOnly' }) &&
        babelTypes.isBooleanLiteral(property.value, { value: true })
    )
  );
};

/**
 * Analyses how the result of a single `useIntlayer('key')` / `getIntlayer('key')`
 * call expression is consumed, then records the field usage into `pruneContext`.
 *
 * Recognised patterns:
 *   const { fieldA, fieldB } = useIntlayer('key')  → records {fieldA, fieldB}
 *   useIntlayer('key').fieldA                       → records {fieldA}
 *   useIntlayer('key')['fieldA']                    → records {fieldA}
 *   const { ...rest } = useIntlayer('key')          → records 'all' (spread)
 *   const result = useIntlayer('key')               → records the fields read on `result`
 *   const [a, { b }] = await Promise.all([getIntlayer('x'), …])
 *                                                   → each element tracked like a declarator
 *
 * TypeScript casts (`as`, `satisfies`, `!`) are looked through, and test-only
 * uses (`!field`, `field && …`) expose no key names.
 */
export const analyzeCallExpressionUsage = (
  babelTypes: typeof BabelTypes,
  pruneContext: PruneContext,
  callExpressionPath: NodePath<BabelTypes.CallExpression>,
  dictionaryKey: string,
  currentSourceFilePath: string,
  isSfcFile: boolean
): void => {
  // `useIntlayer('key', { metadataOnly: true })` returns the metadata, which
  // the purge keeps: no content field is read.
  if (isMetadataOnlyRead(babelTypes, callExpressionPath.node.arguments[1])) {
    return;
  }

  /** Mark the dictionary key as having an untracked binding in this file. */
  const markUntrackedBinding = (): void => {
    const existingPaths =
      pruneContext.dictionaryKeysWithUntrackedBindings.get(dictionaryKey) ?? [];
    if (!existingPaths.includes(currentSourceFilePath)) {
      pruneContext.dictionaryKeysWithUntrackedBindings.set(dictionaryKey, [
        ...existingPaths,
        currentSourceFilePath,
      ]);
    }
    recordFieldUsage(pruneContext, dictionaryKey, 'all');
  };

  /** Record that the content value at `fieldPath` is consumed opaquely. */
  const markOpaqueField = (
    fieldPath: string[],
    line: number | undefined
  ): void => {
    const pathToOccurrence =
      pruneContext.dictionaryKeysWithOpaqueFields.get(dictionaryKey) ??
      new Map<string, OpaqueFieldOccurrence>();
    const location =
      line !== undefined
        ? `${currentSourceFilePath}:${line}`
        : currentSourceFilePath;
    const joinedFieldPath = fieldPath.join('.');
    const occurrence = pathToOccurrence.get(joinedFieldPath) ?? {
      fieldPath: [...fieldPath],
      locations: [],
    };
    if (!occurrence.locations.includes(location)) {
      occurrence.locations.push(location);
    }
    pathToOccurrence.set(joinedFieldPath, occurrence);
    pruneContext.dictionaryKeysWithOpaqueFields.set(
      dictionaryKey,
      pathToOccurrence
    );
  };

  /** Register a plain variable binding in an SFC file for a second-pass analysis. */
  const deferFrameworkAnalysis = (variableName: string): void => {
    const existing =
      pruneContext.pendingFrameworkAnalysis.get(currentSourceFilePath) ?? [];
    if (
      !existing.some(
        (e) =>
          e.variableName === variableName && e.dictionaryKey === dictionaryKey
      )
    ) {
      existing.push({ variableName, dictionaryKey });
    }
    pruneContext.pendingFrameworkAnalysis.set(currentSourceFilePath, existing);
  };

  /**
   * Analyses how the content value at `fieldPath` (currently referenced by
   * `refPath`) is consumed, to detect opaque consumption (passing a dictionary
   * value as-is to a prop or function argument).
   *
   * Member-access chains and destructuring are followed recursively with an
   * extended field path, so the *terminal* consumption of a chain like
   * `content.sections.hero` decides opacity — mirroring how far the
   * source-code renamer can rewrite accesses. When the terminal consumption
   * escapes static tracking, the deepest reached field path is marked opaque
   * so the children of that value keep their original key names.
   */
  const analyzeOpaqueUsage = (
    referencePath: NodePath<BabelTypes.Node>,
    fieldPath: string[]
  ): void => {
    const refPath = skipTransparentWrappers(babelTypes, referencePath);

    // `!field`, `field && …`: only tested, no key name escapes.
    if (isTestOnlyUse(babelTypes, refPath)) return;

    // 1. Chained member access (e.g. field.sub or field?.sub): follow the
    //    chain with an extended path and analyse the terminal consumption.
    const memberRead = getMemberRead(babelTypes, refPath);
    if (memberRead) {
      const { memberPath, fieldName } = memberRead;

      // Numeric index access ([0], [1], …) is transparent: the JSON renamers
      // apply the same rename map to every array element.
      if (
        memberPath.node.computed &&
        babelTypes.isNumericLiteral(memberPath.node.property)
      ) {
        analyzeOpaqueUsage(memberPath, fieldPath);
        return;
      }

      if (fieldName !== undefined) {
        analyzeOpaqueUsage(memberPath, [...fieldPath, fieldName]);
        return;
      }

      // Dynamic computed access (field[expr]): the renamer cannot rewrite the
      // key, so the children of the current path must keep their names.
      markOpaqueField(fieldPath, refPath.node.loc?.start.line);
      return;
    }

    const parentNode = refPath.parent;

    // 2. Destructuring (e.g. const { sub } = field): follow each binding.
    if (
      babelTypes.isVariableDeclarator(parentNode) &&
      babelTypes.isObjectPattern(parentNode.id) &&
      parentNode.init === refPath.node
    ) {
      analyzeOpaqueDestructuring(parentNode.id, refPath, fieldPath);
      return;
    }

    // 3. Alias (e.g. const table = content.summary.table): follow the alias.
    if (
      babelTypes.isVariableDeclarator(parentNode) &&
      babelTypes.isIdentifier(parentNode.id) &&
      parentNode.init === refPath.node
    ) {
      analyzeFieldBinding(
        parentNode.id.name,
        refPath,
        fieldPath,
        refPath.node.loc?.start.line
      );
      return;
    }

    // 4. Opaque consumption (passed to prop, function, array literal, etc.)
    markOpaqueField(fieldPath, refPath.node.loc?.start.line);
  };

  /**
   * Follows a local variable holding the content value at `fieldPath`.
   *
   * A reassigned variable may hold anything, and an SFC template can read it
   * out of Babel's sight, so both are opaque.
   */
  const analyzeFieldBinding = (
    variableName: string,
    scopePath: NodePath<BabelTypes.Node>,
    fieldPath: string[],
    line: number | undefined
  ): void => {
    const variableBinding = scopePath.scope.getBinding(variableName);

    if (isSfcFile || !variableBinding?.constant) {
      markOpaqueField(fieldPath, line);
      return;
    }

    for (const referencePath of variableBinding.referencePaths) {
      analyzeOpaqueUsage(referencePath, fieldPath);
    }
  };

  /** Follows the target a destructured property binds its value to. */
  const analyzeDestructuredTarget = (
    property: BabelTypes.ObjectProperty,
    scopePath: NodePath<BabelTypes.Node>,
    fieldPath: string[]
  ): void => {
    // A default value ({ field = fallback }) wraps the binding target.
    const bindingTarget = babelTypes.isAssignmentPattern(property.value)
      ? property.value.left
      : property.value;
    const line = property.loc?.start.line;

    if (babelTypes.isObjectPattern(bindingTarget)) {
      analyzeOpaqueDestructuring(bindingTarget, scopePath, fieldPath);
    } else if (babelTypes.isIdentifier(bindingTarget)) {
      analyzeFieldBinding(bindingTarget.name, scopePath, fieldPath, line);
    } else {
      // Array patterns and other targets escape the rename walk.
      markOpaqueField(fieldPath, line);
    }
  };

  /**
   * Analyses a destructuring pattern applied to the content value at
   * `fieldPath`, following each bound local variable.
   *
   * Patterns the source-code renamer cannot rewrite (rest elements, dynamic
   * or numeric keys, array patterns) mark the corresponding path opaque.
   */
  const analyzeOpaqueDestructuring = (
    objectPattern: BabelTypes.ObjectPattern,
    scopePath: NodePath<BabelTypes.Node>,
    fieldPath: string[]
  ): void => {
    for (const property of objectPattern.properties) {
      const keyName = babelTypes.isObjectProperty(property)
        ? readStaticPropertyKey(babelTypes, property)
        : undefined;

      // A rest element re-exposes the remaining fields under their original
      // names, and an unknown key may be any of them.
      if (!babelTypes.isObjectProperty(property) || keyName === undefined) {
        markOpaqueField(fieldPath, property.loc?.start.line);
        continue;
      }

      analyzeDestructuredTarget(property, scopePath, [...fieldPath, keyName]);
    }
  };

  /**
   * Records the fields a pattern destructures from the content root. The whole
   * dictionary is kept when they cannot be determined statically: rest
   * element, dynamic or numeric key, or a runtime method (`{ onChange }`)
   * that hands the content over.
   */
  const recordDestructuredFields = (
    objectPattern: BabelTypes.ObjectPattern,
    scopePath: NodePath<BabelTypes.Node>
  ): void => {
    const fieldNames = new Set<string>();

    for (const property of objectPattern.properties) {
      const fieldName = babelTypes.isObjectProperty(property)
        ? readStaticPropertyKey(babelTypes, property)
        : undefined;

      if (
        !babelTypes.isObjectProperty(property) ||
        fieldName === undefined ||
        CHAINABLE_RUNTIME_METHOD_NAMES.has(fieldName)
      ) {
        recordFieldUsage(pruneContext, dictionaryKey, 'all');
        return;
      }

      fieldNames.add(fieldName);
      analyzeDestructuredTarget(property, scopePath, [fieldName]);
    }

    recordFieldUsage(pruneContext, dictionaryKey, fieldNames);
  };

  /** Outcome of {@link analyzeContentMember}. */
  type ContentMemberUsage =
    /** Field read, by name. */
    | { fieldName: string }
    /** `content.onChange(cb)`: analysed on its own, no field is read. */
    | 'runtime-method'
    /** Dynamic key, or `.then(cb)`: any field may be read. */
    | 'untracked';

  /**
   * Analyses a member access on the content root: `content.field`,
   * `content.onChange(cb)` or `content[key]`.
   */
  const analyzeContentMember = ({
    memberPath,
    fieldName,
  }: MemberRead): ContentMemberUsage => {
    // content.then(cb): the content escapes into the callback.
    if (fieldName === undefined || fieldName === PROMISE_THEN_PROPERTY_NAME) {
      return 'untracked';
    }

    // content.onChange(cb): a runtime subscription. Read the fields out of the
    // callback instead of recording `onChange` itself. A bare
    // `content.onChange` that is never called stays an ordinary field access.
    const chainedCallPath = CHAINABLE_RUNTIME_METHOD_NAMES.has(fieldName)
      ? getInvokedCallPath(memberPath)
      : undefined;
    if (chainedCallPath) {
      analyzeContentCallbacks(chainedCallPath, fieldName);
      analyzeContentRoot(chainedCallPath);
      return 'runtime-method';
    }

    // Check usage of the field to look for opaque consumption
    analyzeOpaqueUsage(memberPath, [fieldName]);
    return { fieldName };
  };

  /**
   * Analyses callbacks receiving a content root from a runtime helper or array map.
   *
   * The callback receives the freshly-resolved content root, so its parameter
   * is walked exactly like `const content = useIntlayer('key')` — either as a
   * plain binding or as a destructuring pattern.
   */
  const analyzeContentCallbacks = (
    callPath: NodePath<
      BabelTypes.CallExpression | BabelTypes.OptionalCallExpression
    >,
    methodName: string
  ): void => {
    for (const argumentPath of callPath.get('arguments')) {
      const callbackPath = resolveFunction(babelTypes, argumentPath);

      if (!callbackPath) {
        // `onChange(props.listener)`: the content reaches unknown code. An
        // options object or the host of `observe(host)` does not read it.
        if (
          methodName === SUBSCRIPTION_METHOD_NAME &&
          !argumentPath.isObjectExpression()
        ) {
          markUntrackedBinding();
        }
        continue;
      }

      const [firstParameterPath] = callbackPath.get('params');
      if (!firstParameterPath) continue; // callback ignores the content

      // A named callback can also be handed the content of other dictionaries,
      // whose aliases differ.
      if (callbackPath.node !== argumentPath.node) {
        pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
      }

      // (content) => … — walk the parameter's references.
      if (firstParameterPath.isIdentifier()) {
        const parameterBinding = callbackPath.scope.getBinding(
          firstParameterPath.node.name
        );
        const accessedFieldNames = parameterBinding
          ? readContentBindingFields(parameterBinding)
          : null;

        if (accessedFieldNames) {
          recordFieldUsage(pruneContext, dictionaryKey, accessedFieldNames);
        } else {
          markUntrackedBinding();
        }
        continue;
      }

      // ({ title }) => … — destructured directly in the parameter list.
      if (firstParameterPath.isObjectPattern()) {
        recordDestructuredFields(firstParameterPath.node, callbackPath);
        continue;
      }

      markUntrackedBinding();
    }
  };

  /**
   * Walks every reference of a local binding holding the content root.
   *
   * @returns The top-level fields it reads, or `null` when a reference escaped
   *   static tracking, meaning the whole dictionary must be kept.
   */
  const readContentBindingFields = ({
    referencePaths,
    constant,
  }: Pick<Binding, 'referencePaths' | 'constant'>): Set<string> | null => {
    const accessedFieldNames = new Set<string>();

    // A reassigned variable can hold another dictionary, whose aliases differ.
    if (!constant) {
      pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
    }

    for (const bindingReferencePath of referencePaths) {
      const referencePath = skipTransparentWrappers(
        babelTypes,
        bindingReferencePath
      );

      // `if (!content)`: only tested, no key name escapes.
      if (isTestOnlyUse(babelTypes, referencePath)) continue;

      const arrayPath = referencePath.parentPath;
      if (arrayPath?.isArrayExpression()) {
        // SFC templates can also read the binding outside Babel's scope.
        const mapCall = isSfcFile
          ? undefined
          : getInlineMapCall(babelTypes, arrayPath);
        if (!mapCall) return null;

        // The callback may receive entries from different dictionaries with
        // incompatible aliases. Prune unused fields but keep the shared names.
        pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
        analyzeContentCallbacks(mapCall, 'map');
        continue;
      }

      // Solid / Angular: content() signal accessor → content().field
      const accessorCallPath = getInvokedCallPath(referencePath);
      const contentPath = accessorCallPath ?? referencePath;

      const memberRead = getMemberRead(babelTypes, contentPath);
      if (memberRead) {
        const memberUsage = analyzeContentMember(memberRead);

        if (memberUsage === 'untracked') return null;
        if (memberUsage !== 'runtime-method') {
          accessedFieldNames.add(memberUsage.fieldName);
        }
        continue;
      }

      // const { title } = content()
      const declarator = contentPath.parent;
      if (
        accessorCallPath &&
        babelTypes.isVariableDeclarator(declarator) &&
        babelTypes.isObjectPattern(declarator.id)
      ) {
        recordDestructuredFields(declarator.id, contentPath);
        continue;
      }

      // Used in a non-member-access context (spread, function arg, etc.)
      return null;
    }

    return accessedFieldNames;
  };

  /**
   * Records the fields read through `variableName`, the local binding that
   * receives the content root at `rootPath`.
   */
  const analyzeContentVariable = (
    rootPath: NodePath<BabelTypes.Node>,
    variableName: string
  ): void => {
    const variableBinding = rootPath.scope.getBinding(variableName);
    const accessedFieldNames = variableBinding
      ? readContentBindingFields(variableBinding)
      : null;

    if (!variableBinding || !accessedFieldNames) {
      markUntrackedBinding();
      return;
    }

    if (isSfcFile) {
      // Vue / Svelte / Astro: defer to the framework-specific extractor because
      // Babel scope analysis cannot see the template, nor through `.value` or
      // `$` indirection. It may look at the template only, so the fields the
      // script reads are recorded here.
      if (accessedFieldNames.size > 0) {
        recordFieldUsage(pruneContext, dictionaryKey, accessedFieldNames);
      }
      deferFrameworkAnalysis(variableName);
      return;
    }

    if (variableBinding.referencePaths.length === 0) {
      // Non-SFC file with no visible references – keep all fields.
      markUntrackedBinding();
      return;
    }

    recordFieldUsage(pruneContext, dictionaryKey, accessedFieldNames);
  };

  /**
   * Records the fields read through a class field holding the content: the
   * `this.field` reads of the class, plus the `field().name` reads of its
   * `@Component` template.
   *
   * Only a private field, or a component field, is followed: any other public
   * field can be read by code outside the class. Field renaming is skipped,
   * since the template reads are not rewritten.
   */
  const analyzeContentClassField = (
    contentClassField: ContentClassField
  ): void => {
    const { classPath, fieldName, isPrivateName, isPrivate } =
      contentClassField;
    const componentMetadata = getComponentDecoratorMetadata(
      babelTypes,
      classPath
    );

    if (!isPrivate && !componentMetadata) {
      markUntrackedBinding();
      return;
    }

    const { referencePaths, hasEscapedThis } = collectClassFieldReferences(
      babelTypes,
      contentClassField
    );

    if (hasEscapedThis) {
      markUntrackedBinding();
      return;
    }

    // An assignment to the field is one of its references: it is untracked.
    const accessedFieldNames = readContentBindingFields({
      referencePaths,
      constant: true,
    });

    if (!accessedFieldNames) {
      markUntrackedBinding();
      return;
    }

    // A `#field` cannot be read by the template.
    const templateSources =
      componentMetadata && !isPrivateName
        ? readComponentTemplateSources(
            babelTypes,
            componentMetadata,
            currentSourceFilePath
          )
        : { templates: [], hostExpressions: [] };

    if (!templateSources) {
      markUntrackedBinding();
      return;
    }

    const templateFieldReads = collectTemplateFieldReads(
      templateSources,
      fieldName
    );

    if (!templateFieldReads) {
      markUntrackedBinding();
      return;
    }

    pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);

    // `@for (entry of content(); …)`: every entry is read.
    if (templateFieldReads === 'all') {
      recordFieldUsage(pruneContext, dictionaryKey, 'all');
      return;
    }

    for (const templateFieldName of templateFieldReads) {
      accessedFieldNames.add(templateFieldName);
    }

    if (accessedFieldNames.size === 0) {
      // Never read where the analysis looks: keep every field.
      markUntrackedBinding();
      return;
    }

    recordFieldUsage(pruneContext, dictionaryKey, accessedFieldNames);
  };

  /**
   * Analyses how the content root produced by `expressionPath` is consumed.
   *
   * `expressionPath` is the `useIntlayer('key')` call itself, or any expression that
   * evaluates back to the same content object — currently the result of a
   * chainable runtime helper such as `.onChange(…)`.
   */
  const analyzeContentRoot = (
    expressionPath: NodePath<BabelTypes.Node>
  ): void => {
    const resolution = resolveContentRoot(babelTypes, expressionPath);

    // const [, b] = await Promise.all([getIntlayer('skipped'), …])
    if (resolution.kind === 'discarded') return;

    const { rootPath } = resolution;

    if (resolution.kind === 'binding') {
      const { bindingTarget } = resolution;

      // ── Pattern 1: const { fieldA, fieldB } = useIntlayer('key') ──────────
      if (babelTypes.isObjectPattern(bindingTarget)) {
        recordDestructuredFields(bindingTarget, rootPath);
        return;
      }

      // ── Pattern 3: const content = useIntlayer('key') ─────────────────────
      analyzeContentVariable(rootPath, bindingTarget.name);
      return;
    }

    // ── Pattern 5: class field, `content = useIntlayer('key')` ──────────────
    const contentClassField = getContentClassField(babelTypes, rootPath);
    if (contentClassField) {
      analyzeContentClassField(contentClassField);
      return;
    }

    // ── Pattern 2: useIntlayer('key').fieldA / useIntlayer('key')?.fieldA ────
    const memberRead = getMemberRead(babelTypes, rootPath);
    if (memberRead) {
      const memberUsage = analyzeContentMember(memberRead);

      if (memberUsage === 'untracked') {
        markUntrackedBinding();
      } else if (memberUsage !== 'runtime-method') {
        recordFieldUsage(
          pruneContext,
          dictionaryKey,
          new Set([memberUsage.fieldName])
        );
      }
      return;
    }

    // ── Pattern 4: bare call – result is discarded ──────────────────────────
    if (babelTypes.isExpressionStatement(rootPath.parent)) {
      return; // no usage to record
    }

    // ── Fallback: result passed as argument, used in ternary, etc. ──────────
    markUntrackedBinding();
  };

  // `getIntlayer('key')` is consumed through its `await`, so the content
  // root is the await expression — reading the call's own parent would see
  // only the `AwaitExpression` and give up on every field.
  analyzeContentRoot(callExpressionPath);
};
