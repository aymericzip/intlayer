import type { RoutingConfig } from '@intlayer/types/config';
import * as recast from 'recast';
import { typescriptParser } from '../../utils/babelParser';
import { isModuleScopeBinding } from './astImports';
import { genericRecastVisit } from './configObjectVisitor';
import { migrateIntlayerConfig } from './migrateIntlayerConfig';
import type { CompatVitePluginConfig } from './packageManager';

const { builders: b, namedTypes: n } = recast.types;

/** The locale routing strategies supported by the Intlayer configuration. */
export type RoutingMode = RoutingConfig['mode'];

/** Narrows an arbitrary recast node to an object expression. */
const isObjectExpression = (node: any): boolean =>
  Boolean(node) &&
  (node.type === 'ObjectExpression' || n.ObjectExpression.check(node));

/**
 * Finds a property by key name on an object expression, creating it with the
 * provided default value node when it is absent. Returns the property node so
 * callers can read or mutate its value while preserving any attached comments.
 */
const ensureObjectProperty = (
  objExpr: any,
  key: string,
  defaultValueNode: any
): any => {
  let property = (objExpr.properties as any[]).find((prop: any) => {
    if (!prop?.key) return false;
    return (prop.key.name ?? prop.key.value) === key;
  });

  if (!property) {
    property = b.property('init', b.identifier(key), defaultValueNode);
    (objExpr.properties as any[]).push(property);
  }

  return property;
};

/**
 * Sets (or replaces) a property's value on an object expression. When the
 * property already exists only its value node is swapped, which keeps the
 * leading documentation comment in place.
 */
const setObjectPropertyValue = (
  objExpr: any,
  key: string,
  valueNode: any
): void => {
  const property = (objExpr.properties as any[]).find((prop: any) => {
    if (!prop?.key) return false;
    return (prop.key.name ?? prop.key.value) === key;
  });

  if (property) {
    property.value = valueNode;
    return;
  }

  (objExpr.properties as any[]).push(
    b.property('init', b.identifier(key), valueNode)
  );
};

/**
 * Adds a `process.env.<envVar>` reference property to an object expression when
 * the property is not already present. Existing values are left untouched.
 */
const addEnvReferenceProperty = (
  objExpr: any,
  key: string,
  envVar: string
): void => {
  const hasProperty = (objExpr.properties as any[]).some((prop: any) => {
    if (!prop?.key) return false;
    return (prop.key.name ?? prop.key.value) === key;
  });

  if (hasProperty) return;

  (objExpr.properties as any[]).push(
    b.property(
      'init',
      b.identifier(key),
      b.memberExpression(
        b.memberExpression(b.identifier('process'), b.identifier('env')),
        b.identifier(envVar)
      )
    )
  );
};

/**
 * Sets `routing.mode` in an Intlayer configuration file to the requested
 * strategy. Idempotent: re-running with the same mode produces identical
 * output. Supports `.ts`, `.mjs`, `.js` and `.cjs` configs; JSON configs are
 * handled with a scoped string replacement since they cannot be parsed by the
 * TypeScript recast parser.
 */
export const setIntlayerConfigRoutingMode = (
  content: string,
  extension: string,
  mode: RoutingMode
): string => {
  if (extension === 'json') {
    return content.replace(
      /("mode"\s*:\s*)"(?:prefix-no-default|prefix-all|no-prefix|search-params)"/,
      `$1"${mode}"`
    );
  }

  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  genericRecastVisit(ast, (objExpr) => {
    if (!isObjectExpression(objExpr)) return;

    const routingProperty = ensureObjectProperty(
      objExpr,
      'routing',
      b.objectExpression([])
    );

    if (!isObjectExpression(routingProperty.value)) return;

    setObjectPropertyValue(
      routingProperty.value,
      'mode',
      b.stringLiteral(mode)
    );
  });

  return recast.print(ast).code;
};

/** AI settings written to the `ai` block of an Intlayer configuration. */
export type IntlayerConfigAiSettings = {
  provider: string;
  model?: string;
  /** Environment variable holding the API key, referenced as `process.env.X`. */
  apiKeyEnvironmentVariable?: string;
};

/**
 * Sets `ai.provider`, `ai.model` and `ai.apiKey` (as a `process.env`
 * reference) in an Intlayer configuration file, keeping the other `ai`
 * fields. JSON configs get the provider and model only: they cannot reference
 * environment variables.
 */
export const setIntlayerConfigAi = (
  content: string,
  extension: string,
  { provider, model, apiKeyEnvironmentVariable }: IntlayerConfigAiSettings
): string => {
  if (extension === 'json') {
    const config = JSON.parse(content) as Record<string, unknown>;
    const aiConfig = (
      typeof config.ai === 'object' && config.ai !== null ? config.ai : {}
    ) as Record<string, unknown>;

    config.ai = { ...aiConfig, provider, ...(model ? { model } : {}) };

    return `${JSON.stringify(config, null, 2)}\n`;
  }

  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  genericRecastVisit(ast, (objExpr) => {
    if (!isObjectExpression(objExpr)) return;

    const aiProperty = ensureObjectProperty(
      objExpr,
      'ai',
      b.objectExpression([])
    );

    if (!isObjectExpression(aiProperty.value)) return;

    const aiObject = aiProperty.value;

    setObjectPropertyValue(aiObject, 'provider', b.stringLiteral(provider));

    if (model) {
      setObjectPropertyValue(aiObject, 'model', b.stringLiteral(model));
    }

    if (apiKeyEnvironmentVariable) {
      setObjectPropertyValue(
        aiObject,
        'apiKey',
        b.memberExpression(
          b.memberExpression(b.identifier('process'), b.identifier('env')),
          b.identifier(apiKeyEnvironmentVariable)
        )
      );
    }
  });

  return recast.print(ast).code;
};

/**
 * Sets `routing.enableProxy` in an Intlayer configuration file. Idempotent and
 * comment-preserving: an existing property only has its value swapped. Supports
 * `.ts`, `.mjs`, `.js`, `.cjs` and `.json` configs.
 */
export const setIntlayerConfigEnableProxy = (
  content: string,
  extension: string,
  enableProxy: boolean
): string => {
  // The JSON template carries comments, so a scoped replacement is used rather
  // than `JSON.parse`.
  if (extension === 'json') {
    return content.replace(
      /("enableProxy"\s*:\s*)(?:true|false)/,
      `$1${enableProxy}`
    );
  }

  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  genericRecastVisit(ast, (objExpr) => {
    if (!isObjectExpression(objExpr)) return;

    const routingProperty = ensureObjectProperty(
      objExpr,
      'routing',
      b.objectExpression([])
    );

    if (!isObjectExpression(routingProperty.value)) return;

    setObjectPropertyValue(
      routingProperty.value,
      'enableProxy',
      b.booleanLiteral(enableProxy)
    );
  });

  return recast.print(ast).code;
};

/** Default `routing.storage` written when the routing section is reduced. */
const DEFAULT_ROUTING_STORAGE = ['cookie', 'header'] as const;

/**
 * Reduces `routing` in an Intlayer configuration file to its `storage` entry,
 * for projects without URL routing (backend-only, React Native…) where the
 * routing mode and the locale proxy have no effect. An existing `storage`
 * value is kept; otherwise `['cookie', 'header']` is written. JSON configs are
 * returned unchanged.
 */
export const setIntlayerConfigRoutingStorageOnly = (
  content: string,
  extension: string
): string => {
  if (extension === 'json') return content;

  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  genericRecastVisit(ast, (objExpr) => {
    if (!isObjectExpression(objExpr)) return;

    const routingProperty = ensureObjectProperty(
      objExpr,
      'routing',
      b.objectExpression([])
    );

    if (!isObjectExpression(routingProperty.value)) return;

    const existingStorageProperty = (
      routingProperty.value.properties as any[]
    ).find((prop: any) => (prop?.key?.name ?? prop?.key?.value) === 'storage');

    const storageProperty =
      existingStorageProperty ??
      b.property(
        'init',
        b.identifier('storage'),
        b.arrayExpression(
          DEFAULT_ROUTING_STORAGE.map((storage) => b.stringLiteral(storage))
        )
      );

    routingProperty.value.properties = [storageProperty];
  });

  return recast.print(ast, { tabWidth: 2 }).code;
};

/**
 * Enables the Intlayer visual editor in a configuration file: sets
 * `editor.enabled` to `true` and wires `auth.clientId` / `auth.clientSecret`
 * to the `INTLAYER_CLIENT_ID` / `INTLAYER_CLIENT_SECRET` environment
 * variables. A v9 configuration is migrated first, so its credentials are not
 * duplicated. Idempotent and non-destructive — existing `clientId` /
 * `clientSecret` values are preserved. Only `.ts`, `.mjs`, `.js` and `.cjs`
 * configs are supported (JSON cannot reference `process.env`).
 */
export const enableIntlayerEditorConfig = (content: string): string => {
  const ast = recast.parse(migrateIntlayerConfig(content, 'ts').content, {
    parser: typescriptParser,
  });

  genericRecastVisit(ast, (objExpr) => {
    if (!isObjectExpression(objExpr)) return;

    const editorProperty = ensureObjectProperty(
      objExpr,
      'editor',
      b.objectExpression([])
    );

    if (isObjectExpression(editorProperty.value)) {
      setObjectPropertyValue(
        editorProperty.value,
        'enabled',
        b.booleanLiteral(true)
      );
    }

    const authProperty = ensureObjectProperty(
      objExpr,
      'auth',
      b.objectExpression([])
    );

    if (!isObjectExpression(authProperty.value)) return;

    addEnvReferenceProperty(
      authProperty.value,
      'clientId',
      'INTLAYER_CLIENT_ID'
    );
    addEnvReferenceProperty(
      authProperty.value,
      'clientSecret',
      'INTLAYER_CLIENT_SECRET'
    );
  });

  return recast.print(ast).code;
};

/**
 * True when `statement` is one of the module's own import statements —
 * `import … from '…'` in ESM, `const … = require('…')` in CJS.
 */
const isImportStatement = (statement: any, isCJS: boolean): boolean => {
  if (!isCJS) return n.ImportDeclaration.check(statement);

  return (
    n.VariableDeclaration.check(statement) &&
    statement.declarations.some(
      (declarator: any) =>
        n.VariableDeclarator.check(declarator) &&
        n.CallExpression.check(declarator.init) &&
        n.Identifier.check(declarator.init.callee) &&
        declarator.init.callee.name === 'require'
    )
  );
};

/**
 * Adds `declaration` to the top of the module, after the leading import block
 * so the injected import is grouped with the existing ones.
 *
 * Unshifting blindly would push the file's leading comments down one
 * statement, which silently disables directives that only apply on the first
 * line — `// @ts-check`, present in the config Astro and Vite scaffold.
 */
const insertImportDeclaration = (
  ast: any,
  isCJS: boolean,
  declaration: any
): void => {
  const body = ast.program.body;

  let insertionIndex = 0;
  while (
    insertionIndex < body.length &&
    isImportStatement(body[insertionIndex], isCJS)
  ) {
    insertionIndex++;
  }

  // No import to group with: keep the file's leading comments on the first
  // line by moving them onto the injected statement.
  if (insertionIndex === 0 && body.length > 0) {
    const leadingComments = (body[0].comments ?? []).filter(
      (comment: any) => comment.leading
    );

    if (leadingComments.length > 0) {
      body[0].comments = (body[0].comments ?? []).filter(
        (comment: any) => !comment.leading
      );
      declaration.comments = leadingComments;
    }
  }

  body.splice(insertionIndex, 0, declaration);
};

const injectImport = (
  ast: any,
  isCJS: boolean,
  importName: string,
  source: string,
  isDefaultImport = false
) => {
  // Never redeclare an identifier already bound at module scope (e.g. imported
  // from another source or declared locally) — that would be a parse error.
  if (!isCJS && isModuleScopeBinding(ast, importName)) return;

  const body = ast.program.body;
  const hasImport = body.some((stmt: any) => {
    if (isCJS) {
      return (
        n.VariableDeclaration.check(stmt) &&
        stmt.declarations.some(
          (decl: any) =>
            n.VariableDeclarator.check(decl) &&
            n.CallExpression.check(decl.init) &&
            n.Identifier.check(decl.init.callee) &&
            decl.init.callee.name === 'require' &&
            n.StringLiteral.check(decl.init.arguments[0]) &&
            decl.init.arguments[0].value === source
        )
      );
    }
    return (
      n.ImportDeclaration.check(stmt) &&
      (stmt.source.value === source ||
        stmt.specifiers?.some(
          (spec: any) =>
            (n.ImportSpecifier.check(spec) &&
              spec.imported.name === importName) ||
            (n.ImportDefaultSpecifier.check(spec) &&
              spec.local?.name === importName)
        ))
    );
  });

  if (hasImport) return;

  const declaration = isCJS
    ? b.variableDeclaration('const', [
        b.variableDeclarator(
          b.identifier(`{ ${importName} }`),
          b.callExpression(b.identifier('require'), [b.stringLiteral(source)])
        ),
      ])
    : b.importDeclaration(
        [
          isDefaultImport
            ? b.importDefaultSpecifier(b.identifier(importName))
            : b.importSpecifier(b.identifier(importName)),
        ],
        b.stringLiteral(source)
      );

  insertImportDeclaration(ast, isCJS, declaration);
};

const updatePluginArray = (
  objExpr: any,
  propertyName: string,
  pluginName: string
) => {
  if (
    !objExpr ||
    (objExpr.type !== 'ObjectExpression' && !n.ObjectExpression.check(objExpr))
  )
    return;

  let prop = objExpr.properties.find((p: any) => {
    if (!p?.key) return false;
    const keyName = p.key.name || p.key.value;
    return keyName === propertyName;
  }) as any;

  if (!prop) {
    prop = b.property(
      'init',
      b.identifier(propertyName),
      b.arrayExpression([])
    );
    objExpr.properties.push(prop);
  }

  const arrayValue = prop.value;

  if (
    arrayValue &&
    (arrayValue.type === 'ArrayExpression' ||
      n.ArrayExpression.check(arrayValue))
  ) {
    const hasPlugin = arrayValue.elements.some((el: any) => {
      const callee = el?.callee;
      if (!callee) return false;
      const name = callee.name || callee.id?.name;
      return name === pluginName || name === 'il';
    });

    if (!hasPlugin) {
      arrayValue.elements.push(b.callExpression(b.identifier(pluginName), []));
    }
  }
};

/**
 * Detects whether a Vite config already wires in an Intlayer plugin — either the
 * base `vite-intlayer` plugin or one of the compat adapters (e.g.
 * `reactI18nextVitePlugin` from `@intlayer/react-i18next/plugin`). The compat
 * plugins internally wrap `intlayer()`, so a standalone `intlayer()` must not be
 * appended when one is already present, otherwise the plugin runs twice.
 */
export const hasIntlayerVitePlugin = (content: string): boolean =>
  content.includes('vite-intlayer') ||
  /@intlayer\/[^'"]+\/plugin/.test(content);

export const updateViteConfig = (
  content: string,
  extension: string
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile =
    extension === 'cjs' ||
    (content.includes('module.exports') && !content.includes('import '));

  injectImport(ast, isCJSFile, 'intlayer', 'vite-intlayer');

  genericRecastVisit(ast, (obj) =>
    updatePluginArray(obj, 'plugins', 'intlayer')
  );

  return recast.print(ast).code;
};

/** Integration `updateAstroConfig` registers, with the module exporting it. */
type AstroIntegrationImport = { name: string; source: string };

export const updateAstroConfig = (
  content: string,
  extension: string,
  integration: AstroIntegrationImport = {
    name: 'intlayer',
    source: 'astro-intlayer',
  }
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile =
    extension === 'cjs' ||
    (content.includes('module.exports') && !content.includes('import '));

  injectImport(ast, isCJSFile, integration.name, integration.source);

  genericRecastVisit(ast, (obj) =>
    updatePluginArray(obj, 'integrations', integration.name)
  );

  return recast.print(ast).code;
};

export const updateNextConfig = (
  content: string,
  extension: string
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile = extension === 'cjs' || content.includes('module.exports');

  injectImport(ast, isCJSFile, 'withIntlayer', 'next-intlayer/server');

  recast.visit(ast, {
    visitExportDefaultDeclaration(path) {
      const declaration = path.node.declaration;
      if (
        n.Expression.check(declaration) &&
        !(
          n.CallExpression.check(declaration) &&
          n.Identifier.check(declaration.callee) &&
          declaration.callee.name === 'withIntlayer'
        )
      ) {
        path
          .get('declaration')
          .replace(
            b.callExpression(b.identifier('withIntlayer'), [declaration as any])
          );
      }
      return false;
    },
    visitAssignmentExpression(path) {
      const { left, right } = path.node;

      if (
        n.MemberExpression.check(left) &&
        recast.print(left).code === 'module.exports' &&
        !(
          n.CallExpression.check(right) &&
          n.Identifier.check(right.callee) &&
          right.callee.name === 'withIntlayer'
        )
      ) {
        path
          .get('right')
          .replace(b.callExpression(b.identifier('withIntlayer'), [right]));
      }
      return false;
    },
  });

  return recast.print(ast).code;
};

/**
 * Returns true when the expression looks like an Immediately Invoked Function
 * Expression (e.g. `(async () => { ... })()`). Such custom async exports cannot
 * be safely wrapped with the synchronous Metro helper, so they are skipped.
 */
const isImmediatelyInvokedFunction = (node: any): boolean =>
  n.CallExpression.check(node) &&
  (n.ArrowFunctionExpression.check(node.callee) ||
    n.FunctionExpression.check(node.callee));

/**
 * Wraps a React Native Metro config's exported value with
 * `configMetroIntlayerSync` from `react-native-intlayer/metro`, injecting the
 * import. The synchronous helper is used because it wraps a plain config object
 * and needs no IIFE, making it safe to inject into existing configs without
 * restructuring them.
 *
 * Non-destructive: returns the content unchanged when the export is already
 * wrapped, when the Intlayer Metro plugin is already present, or when the export
 * is a custom async IIFE that cannot be wrapped synchronously. Callers should
 * compare the result with the input to detect the skipped case.
 */
export const updateMetroConfig = (
  content: string,
  extension: string
): string => {
  if (content.includes('react-native-intlayer')) {
    return content;
  }

  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile =
    extension === 'cjs' ||
    (content.includes('module.exports') && !content.includes('import '));

  const wrapperName = 'configMetroIntlayerSync';

  const isWrappable = (node: any): boolean =>
    n.Expression.check(node) &&
    !isImmediatelyInvokedFunction(node) &&
    !(
      n.CallExpression.check(node) &&
      n.Identifier.check(node.callee) &&
      node.callee.name === wrapperName
    );

  let wrapped = false;

  recast.visit(ast, {
    visitExportDefaultDeclaration(path) {
      const declaration = path.node.declaration;
      if (isWrappable(declaration)) {
        path
          .get('declaration')
          .replace(
            b.callExpression(b.identifier(wrapperName), [declaration as any])
          );
        wrapped = true;
      }
      return false;
    },
    visitAssignmentExpression(path) {
      const { left, right } = path.node;

      if (
        n.MemberExpression.check(left) &&
        recast.print(left).code === 'module.exports' &&
        isWrappable(right)
      ) {
        path
          .get('right')
          .replace(b.callExpression(b.identifier(wrapperName), [right]));
        wrapped = true;
      }
      return false;
    },
  });

  // Only inject the import when an export was actually wrapped, so an
  // un-wrappable config is left completely untouched.
  if (!wrapped) {
    return content;
  }

  injectImport(ast, isCJSFile, wrapperName, 'react-native-intlayer/metro');

  return recast.print(ast).code;
};

/**
 * Builds the contents of a fresh `metro.config.js` wired with the Intlayer
 * Metro plugin. Uses the async `configMetroIntlayer` helper (which can build
 * dictionaries on server start) and picks the default-config source based on
 * whether the project is an Expo app.
 */
export const getMetroConfigTemplate = (isExpo: boolean): string => {
  const defaultConfigSource = isExpo
    ? 'expo/metro-config'
    : '@react-native/metro-config';

  return `const { getDefaultConfig } = require("${defaultConfigSource}");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig);
})();
`;
};

export const updateNuxtConfig = (content: string): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const updateConfigObject = (objExpr: any) => {
    if (
      !objExpr ||
      (objExpr.type !== 'ObjectExpression' &&
        !n.ObjectExpression.check(objExpr))
    )
      return;

    let modulesProp = objExpr.properties.find((p: any) => {
      if (!p?.key) return false;
      const keyName = p.key.name || p.key.value;
      return keyName === 'modules';
    }) as any;

    if (!modulesProp) {
      modulesProp = b.property(
        'init',
        b.identifier('modules'),
        b.arrayExpression([])
      );
      objExpr.properties.push(modulesProp);
    }

    const modulesValue = modulesProp.value;

    if (
      modulesValue &&
      (modulesValue.type === 'ArrayExpression' ||
        n.ArrayExpression.check(modulesValue))
    ) {
      const hasModule = modulesValue.elements.some((el: any) => {
        if (
          n.StringLiteral.check(el) ||
          el.type === 'StringLiteral' ||
          el.type === 'Literal'
        ) {
          return (el.value || el.extra?.rawValue) === 'nuxt-intlayer';
        }
        return false;
      });

      if (!hasModule) {
        modulesValue.elements.push(b.stringLiteral('nuxt-intlayer'));
      }
    }
  };

  genericRecastVisit(ast, updateConfigObject, ['defineNuxtConfig']);

  return recast.print(ast).code;
};

/**
 * Updates a Vite config for vue-i18n compat: injects `vueI18nVitePlugin` from
 * `@intlayer/vue-i18n/plugin` into the plugins array.
 */
export const updateViteConfigForVueI18n = (
  content: string,
  extension: string
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile =
    extension === 'cjs' ||
    (content.includes('module.exports') && !content.includes('import '));

  injectImport(
    ast,
    isCJSFile,
    'vueI18nVitePlugin',
    '@intlayer/vue-i18n/plugin'
  );

  genericRecastVisit(ast, (obj) =>
    updatePluginArray(obj, 'plugins', 'vueI18nVitePlugin')
  );

  return recast.print(ast).code;
};

/**
 * Generic vite config updater for any compat plugin that uses alias injection.
 * Injects the named import from `pluginPackageSource` and appends the plugin
 * call to the `plugins` array.
 */
export const updateViteConfigForCompatPlugin = (
  content: string,
  extension: string,
  pluginConfig: CompatVitePluginConfig
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile =
    extension === 'cjs' ||
    (content.includes('module.exports') && !content.includes('import '));

  injectImport(
    ast,
    isCJSFile,
    pluginConfig.pluginFunctionName,
    pluginConfig.pluginPackageSource
  );

  genericRecastVisit(ast, (obj) =>
    updatePluginArray(obj, 'plugins', pluginConfig.pluginFunctionName)
  );

  return recast.print(ast).code;
};

/**
 * Rewrites the module source of an existing named import in a vite config,
 * keeping the imported binding and its call site untouched. Used when a compat
 * plugin is a drop-in replacement for an i18n library's own vite plugin — e.g.
 * lingui: `import { lingui } from "@lingui/vite-plugin"` becomes
 * `import { lingui } from "@intlayer/lingui/plugin"`, leaving `lingui()` in the
 * `plugins` array as-is. Returns the content unchanged when no matching import
 * is found.
 *
 * @param importName - Imported binding, `'default'` for a default import.
 * @param dropsOptions - Empties the plugin call. Default: `false`.
 */
export const replaceViteConfigPluginImportSource = (
  content: string,
  importName: string,
  fromPackageSource: string,
  toPackageSource: string,
  dropsOptions = false
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  let changed = false;
  let localName: unknown;

  recast.visit(ast, {
    visitImportDeclaration(path) {
      const { source, specifiers } = path.node;
      const importedBinding = (specifiers ?? []).find((specifier) =>
        n.ImportSpecifier.check(specifier)
          ? specifier.imported.name === importName
          : importName === 'default' &&
            n.ImportDefaultSpecifier.check(specifier)
      );

      if (
        n.StringLiteral.check(source) &&
        source.value === fromPackageSource &&
        importedBinding
      ) {
        source.value = toPackageSource;
        localName = importedBinding.local?.name ?? importName;
        changed = true;
      }

      return false;
    },
  });

  if (!changed) return content;

  if (dropsOptions) {
    recast.visit(ast, {
      visitCallExpression(path) {
        const { callee } = path.node;

        if (n.Identifier.check(callee) && callee.name === localName) {
          path.node.arguments = [];
        }

        this.traverse(path);
      },
    });
  }

  return recast.print(ast).code;
};

/**
 * Generic Next.js config wrapper for compat plugins. Injects the import and
 * wraps the default export / `module.exports` with a HOC call.
 */
const wrapNextConfigWithHoc = (
  content: string,
  extension: string,
  hocFunctionName: string,
  pluginPackageSource: string
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile = extension === 'cjs' || content.includes('module.exports');

  injectImport(ast, isCJSFile, hocFunctionName, pluginPackageSource);

  recast.visit(ast, {
    visitExportDefaultDeclaration(path) {
      const declaration = path.node.declaration;
      if (
        n.Expression.check(declaration) &&
        !(
          n.CallExpression.check(declaration) &&
          n.Identifier.check(declaration.callee) &&
          declaration.callee.name === hocFunctionName
        )
      ) {
        path
          .get('declaration')
          .replace(
            b.callExpression(b.identifier(hocFunctionName), [
              declaration as any,
            ])
          );
      }
      return false;
    },
    visitAssignmentExpression(path) {
      const { left, right } = path.node;

      if (
        n.MemberExpression.check(left) &&
        recast.print(left).code === 'module.exports' &&
        !(
          n.CallExpression.check(right) &&
          n.Identifier.check(right.callee) &&
          right.callee.name === hocFunctionName
        )
      ) {
        path
          .get('right')
          .replace(b.callExpression(b.identifier(hocFunctionName), [right]));
      }
      return false;
    },
  });

  return recast.print(ast).code;
};

/**
 * Updates a Next.js config for next-translate compat: wraps the default export
 * with `withNextTranslate` from `@intlayer/next-translate/plugin`.
 */
export const updateNextConfigForNextTranslate = (
  content: string,
  extension: string
): string =>
  wrapNextConfigWithHoc(
    content,
    extension,
    'withNextTranslate',
    '@intlayer/next-translate/plugin'
  );

/**
 * Updates a Nuxt config for nuxtjs-i18n compat: adds `@intlayer/nuxtjs-i18n`
 * to the `modules` array.
 */
export const updateNuxtConfigForNuxtjsI18n = (content: string): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const updateConfigObject = (objExpr: any) => {
    if (
      !objExpr ||
      (objExpr.type !== 'ObjectExpression' &&
        !n.ObjectExpression.check(objExpr))
    )
      return;

    let modulesProp = (objExpr.properties as any[]).find((p: any) => {
      if (!p?.key) return false;
      const keyName = p.key.name || p.key.value;
      return keyName === 'modules';
    }) as any;

    if (!modulesProp) {
      modulesProp = b.property(
        'init',
        b.identifier('modules'),
        b.arrayExpression([])
      );
      (objExpr.properties as any[]).push(modulesProp);
    }

    const modulesValue = modulesProp.value;

    if (
      modulesValue &&
      (modulesValue.type === 'ArrayExpression' ||
        n.ArrayExpression.check(modulesValue))
    ) {
      const hasModule = (modulesValue.elements as any[]).some((el: any) => {
        if (
          n.StringLiteral.check(el) ||
          el.type === 'StringLiteral' ||
          el.type === 'Literal'
        ) {
          return (el.value ?? el.extra?.rawValue) === '@intlayer/nuxtjs-i18n';
        }
        return false;
      });

      if (!hasModule) {
        (modulesValue.elements as any[]).push(
          b.stringLiteral('@intlayer/nuxtjs-i18n')
        );
      }
    }
  };

  genericRecastVisit(ast, updateConfigObject, ['defineNuxtConfig']);

  return recast.print(ast).code;
};

/**
 * Updates a Next.js config for next-i18next compat: wraps the default export
 * with `withNextI18n` from `@intlayer/next-i18next/plugin`.
 */
export const updateNextConfigForNextI18next = (
  content: string,
  extension: string
): string =>
  wrapNextConfigWithHoc(
    content,
    extension,
    'withNextI18n',
    '@intlayer/next-i18next/plugin'
  );

/** Current and deprecated names of the next-intl plugin factory. */
const NEXT_INTL_PLUGIN_FACTORIES = ['createNextIntl', 'createNextIntlPlugin'];

const isNextIntlPluginFactory = (name: unknown): boolean =>
  typeof name === 'string' && NEXT_INTL_PLUGIN_FACTORIES.includes(name);

/**
 * Updates a Next.js config for next-intl compat: replaces any existing
 * `next-intl/plugin` import source with `@intlayer/next-intl/plugin`, or
 * injects `createNextIntl` with a factory-call wrapper when no such
 * import is present.
 */
export const updateNextConfigForNextIntl = (
  content: string,
  extension: string
): string => {
  const ast = recast.parse(content, {
    parser: typescriptParser,
  });

  const isCJSFile = extension === 'cjs' || content.includes('module.exports');
  let replacedExistingSource = false;

  // Replace 'next-intl/plugin' import source with the compat package.
  recast.visit(ast, {
    visitImportDeclaration(path) {
      if (path.node.source.value === 'next-intl/plugin') {
        path.node.source = b.stringLiteral('@intlayer/next-intl/plugin');
        replacedExistingSource = true;
      }
      return false;
    },
  });

  if (replacedExistingSource) {
    return recast.print(ast).code;
  }

  // No existing next-intl/plugin import: check whether the plugin factory is
  // already present from any source before injecting the full factory pattern.
  const hasCreatePlugin = (ast.program.body as any[]).some((stmt: any) => {
    if (!n.ImportDeclaration.check(stmt)) return false;
    return (stmt.specifiers ?? []).some(
      (spec: any) =>
        (n.ImportSpecifier.check(spec) &&
          isNextIntlPluginFactory(spec.imported.name)) ||
        (n.ImportDefaultSpecifier.check(spec) &&
          isNextIntlPluginFactory(spec.local?.name))
    );
  });

  if (hasCreatePlugin) {
    return recast.print(ast).code;
  }

  // Inject the import.
  injectImport(
    ast,
    isCJSFile,
    'createNextIntl',
    '@intlayer/next-intl/plugin',
    true
  );

  // Insert a factory-call variable declaration after the last import.
  const lastImportIndex = (ast.program.body as any[]).reduce(
    (lastIndex: number, stmt: any, index: number) => {
      if (n.ImportDeclaration.check(stmt)) return index;
      return lastIndex;
    },
    -1
  );

  const factoryCallDeclaration = b.variableDeclaration('const', [
    b.variableDeclarator(
      b.identifier('_withNextIntlayer'),
      b.callExpression(b.identifier('createNextIntl'), [])
    ),
  ]);

  (ast.program.body as any[]).splice(
    lastImportIndex + 1,
    0,
    factoryCallDeclaration
  );

  // Wrap the default export with _withNextIntlayer(...).
  recast.visit(ast, {
    visitExportDefaultDeclaration(path) {
      const declaration = path.node.declaration;
      if (
        n.Expression.check(declaration) &&
        !(
          n.CallExpression.check(declaration) &&
          n.Identifier.check(declaration.callee) &&
          declaration.callee.name === '_withNextIntlayer'
        )
      ) {
        path
          .get('declaration')
          .replace(
            b.callExpression(b.identifier('_withNextIntlayer'), [
              declaration as any,
            ])
          );
      }
      return false;
    },
    visitAssignmentExpression(path) {
      const { left, right } = path.node;

      if (
        n.MemberExpression.check(left) &&
        recast.print(left).code === 'module.exports' &&
        !(
          n.CallExpression.check(right) &&
          n.Identifier.check(right.callee) &&
          right.callee.name === '_withNextIntlayer'
        )
      ) {
        path
          .get('right')
          .replace(
            b.callExpression(b.identifier('_withNextIntlayer'), [right])
          );
      }
      return false;
    },
  });

  return recast.print(ast).code;
};
