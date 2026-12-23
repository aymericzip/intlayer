import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { NodePath } from '@babel/core';
import type * as BabelTypes from '@babel/types';
import type { ComponentTemplateSources } from './angularTemplateFieldReads';
import { readStaticPropertyKey, readStaticString } from './staticAstReaders';

/**
 * Reads of a dictionary stored in a class field, the idiomatic Angular (and
 * Lit) form:
 *
 *   @Component({ template: `{{ content().title }}` })
 *   class Hero {
 *     protected readonly content = useIntlayer('hero');
 *     label = computed(() => this.content().subtitle);
 *   }
 */

/** Class field holding the dictionary. */
export type ContentClassField = {
  /** Field name, without the `#` of a private name. */
  fieldName: string;
  /** Class declaring the field. */
  classPath: NodePath<BabelTypes.Class>;
  /** `#field`: only `this.#field` can read it. */
  isPrivateName: boolean;
  /** `#field` or TypeScript `private`: no code outside the class reads it. */
  isPrivate: boolean;
};

/**
 * Returns the class field whose initializer is `valuePath`, or `undefined`
 * when `valuePath` is not a class field initializer.
 *
 * Static and computed fields are left out: they are not instance reads.
 */
export const getContentClassField = (
  babelTypes: typeof BabelTypes,
  valuePath: NodePath<BabelTypes.Node>
): ContentClassField | undefined => {
  const fieldNode = valuePath.parent;
  const classPath = valuePath.parentPath?.parentPath?.parentPath;

  if (!classPath?.isClass()) return undefined;

  if (
    babelTypes.isClassProperty(fieldNode) &&
    fieldNode.value === valuePath.node &&
    !fieldNode.static &&
    !fieldNode.computed &&
    babelTypes.isIdentifier(fieldNode.key)
  ) {
    return {
      fieldName: fieldNode.key.name,
      classPath,
      isPrivateName: false,
      isPrivate: fieldNode.accessibility === 'private',
    };
  }

  if (
    babelTypes.isClassPrivateProperty(fieldNode) &&
    fieldNode.value === valuePath.node &&
    !fieldNode.static
  ) {
    return {
      fieldName: fieldNode.key.id.name,
      classPath,
      isPrivateName: true,
      isPrivate: true,
    };
  }

  return undefined;
};

/** `this.field` / `this.#field` member reads of a class field. */
export type ClassFieldReferences = {
  /** Paths of the `this.field` member expressions. */
  referencePaths: NodePath<BabelTypes.Node>[];
  /**
   * `this` used another way (`const { content } = this`, `this[key]`,
   * `return this`), or the field named on another object (`other.content`,
   * `this.content` of a nested function): it can be read where the analysis
   * cannot see it.
   */
  hasEscapedThis: boolean;
};

/** Field `member` reads, `undefined` for a computed access. */
const readMemberFieldName = (
  babelTypes: typeof BabelTypes,
  {
    property,
    computed,
  }: BabelTypes.MemberExpression | BabelTypes.OptionalMemberExpression
): { name: string; isPrivateName: boolean } | undefined => {
  if (babelTypes.isPrivateName(property)) {
    return { name: property.id.name, isPrivateName: true };
  }

  return !computed && babelTypes.isIdentifier(property)
    ? { name: property.name, isPrivateName: false }
    : undefined;
};

/** Skips a function or class: it binds its own `this`. */
const skipOwnThisScope = (ownThisScopePath: NodePath): void => {
  ownThisScopePath.skip();
};

/**
 * `this` handed to a call or constructor as is: `observe(this)`,
 * `new Controller(this)`. That registers the host, the content field is not
 * read through it.
 */
const isHostArgument = (
  babelTypes: typeof BabelTypes,
  thisPath: NodePath<BabelTypes.ThisExpression>
): boolean => {
  const callNode = thisPath.parent;

  return (
    (babelTypes.isCallExpression(callNode) ||
      babelTypes.isOptionalCallExpression(callNode) ||
      babelTypes.isNewExpression(callNode)) &&
    callNode.arguments.includes(thisPath.node)
  );
};

/**
 * Collects the `this.<fieldName>` reads in the body of the class declaring the
 * field. The `this` of nested functions and classes is another object, unless
 * they read the field on it.
 */
export const collectClassFieldReferences = (
  babelTypes: typeof BabelTypes,
  { classPath, fieldName, isPrivateName }: ContentClassField
): ClassFieldReferences => {
  const referencePaths: NodePath<BabelTypes.Node>[] = [];
  let hasEscapedThis = false;

  classPath.get('body').traverse({
    FunctionDeclaration: skipOwnThisScope,
    FunctionExpression: skipOwnThisScope,
    ObjectMethod: skipOwnThisScope,
    ClassDeclaration: skipOwnThisScope,
    ClassExpression: skipOwnThisScope,
    ThisExpression: (thisPath) => {
      const memberNode = thisPath.parent;

      const isNamedMemberRead =
        (babelTypes.isMemberExpression(memberNode) ||
          babelTypes.isOptionalMemberExpression(memberNode)) &&
        memberNode.object === thisPath.node &&
        !memberNode.computed;

      if (!isNamedMemberRead) {
        if (!isHostArgument(babelTypes, thisPath)) hasEscapedThis = true;
        return;
      }

      const readField = readMemberFieldName(babelTypes, memberNode);

      if (
        readField?.name === fieldName &&
        readField.isPrivateName === isPrivateName &&
        thisPath.parentPath
      ) {
        referencePaths.push(thisPath.parentPath);
      }
    },
  });

  // Another instance (`other.content`), or a nested function called on this one
  const followedNodes = new Set(referencePaths.map(({ node }) => node));

  classPath.get('body').traverse({
    'MemberExpression|OptionalMemberExpression': ({ node }: NodePath) => {
      if (
        followedNodes.has(node) ||
        (!babelTypes.isMemberExpression(node) &&
          !babelTypes.isOptionalMemberExpression(node)) ||
        (!babelTypes.isIdentifier(node.object) &&
          !babelTypes.isThisExpression(node.object))
      ) {
        return;
      }

      const readField = readMemberFieldName(babelTypes, node);

      if (
        readField?.name === fieldName &&
        readField.isPrivateName === isPrivateName
      ) {
        hasEscapedThis = true;
      }
    },
  });

  return { referencePaths, hasEscapedThis };
};

/** Name a decorator is called with: `Component` for `@Component({…})`. */
const getDecoratorName = (
  babelTypes: typeof BabelTypes,
  decorator: BabelTypes.Decorator
): string | undefined => {
  const expression = decorator.expression;
  const callee = babelTypes.isCallExpression(expression)
    ? expression.callee
    : expression;

  if (babelTypes.isIdentifier(callee)) return callee.name;

  if (
    babelTypes.isMemberExpression(callee) &&
    babelTypes.isIdentifier(callee.property)
  ) {
    return callee.property.name;
  }

  return undefined;
};

/** Metadata object of an `@Component({…})` decorator, if the class has one. */
export const getComponentDecoratorMetadata = (
  babelTypes: typeof BabelTypes,
  classPath: NodePath<BabelTypes.Class>
): BabelTypes.ObjectExpression | undefined => {
  for (const decorator of classPath.node.decorators ?? []) {
    if (getDecoratorName(babelTypes, decorator) !== 'Component') continue;

    const expression = decorator.expression;
    const [metadata] = babelTypes.isCallExpression(expression)
      ? expression.arguments
      : [];

    return babelTypes.isObjectExpression(metadata) ? metadata : undefined;
  }

  return undefined;
};

/**
 * Reads the template sources of a component: `template`, the file named by
 * `templateUrl`, and the `host` binding expressions.
 *
 * @returns `null` when a source is not static (template built at runtime,
 *   unreadable file): its reads cannot be listed.
 */
export const readComponentTemplateSources = (
  babelTypes: typeof BabelTypes,
  metadata: BabelTypes.ObjectExpression,
  sourceFilePath: string
): ComponentTemplateSources | null => {
  const templateSources: ComponentTemplateSources = {
    templates: [],
    hostExpressions: [],
  };

  for (const property of metadata.properties) {
    if (!babelTypes.isObjectProperty(property)) {
      // `...sharedMetadata` may hold the template.
      if (babelTypes.isSpreadElement(property)) return null;
      continue;
    }

    const keyName = readStaticPropertyKey(babelTypes, property);

    if (keyName === 'template') {
      const template = readStaticString(babelTypes, property.value);
      if (template === undefined) return null;
      templateSources.templates.push(template);
    } else if (keyName === 'templateUrl') {
      const templateUrl = readStaticString(babelTypes, property.value);
      if (templateUrl === undefined) return null;

      try {
        templateSources.templates.push(
          readFileSync(resolve(dirname(sourceFilePath), templateUrl), 'utf-8')
        );
      } catch {
        return null;
      }
    } else if (keyName === 'host') {
      if (!babelTypes.isObjectExpression(property.value)) return null;

      for (const hostProperty of property.value.properties) {
        if (!babelTypes.isObjectProperty(hostProperty)) return null;

        const hostKey = readStaticPropertyKey(babelTypes, hostProperty);
        if (hostKey === undefined) return null;
        // `class: 'grid'`: a static attribute, not an expression.
        if (!hostKey.startsWith('[') && !hostKey.startsWith('(')) continue;

        const hostExpression = readStaticString(babelTypes, hostProperty.value);
        if (hostExpression === undefined) return null;
        templateSources.hostExpressions.push(hostExpression);
      }
    }
  }

  return templateSources;
};
