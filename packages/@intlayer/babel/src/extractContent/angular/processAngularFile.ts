import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parse, parseExpression } from '@babel/parser';
import {
  applySourceEdits,
  type ContentAccess,
  createComponentExtraction,
  findExistingContentCall,
  getCalleeName,
  getChild,
  getChildren,
  getExtractionIgnoreDirectives,
  type FoundText,
  getField,
  getIdentifierName,
  getReadFieldNames,
  getStringValue,
  isImported,
  isTranslatableAttribute,
  type ScriptAncestors,
  type ScriptNode,
  type SourceEdit,
  type SourceSpan,
  shouldExtract,
  type TextResolution,
  walkScript,
} from '@intlayer/config/extract';
import { runFormatCommand } from '@intlayer/engine/cli';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import MagicString, { type SourceMap } from 'magic-string';
import { generateKey } from '../utils/generateKey';
import { getParserPlugins } from '../utils/getParserPlugins';
import { getStableContentKeys } from '../utils/getStableContentKeys';
import {
  type AngularTemplateCompiler,
  addAngularTemplate,
  getTemplateVariableNames,
} from './angularTemplate';

/** Class decorators whose fields are built in an injection context. */
const ANGULAR_CLASS_DECORATORS = new Set<string>([
  'Component',
  'Directive',
  'Injectable',
  'Pipe',
]);

/** Functions with a `this` of their own. */
const OWN_THIS_FUNCTION_TYPES = new Set<string>([
  'FunctionExpression',
  'FunctionDeclaration',
  'ObjectMethod',
  'ClassMethod',
  'ClassPrivateMethod',
]);

const CLASS_PROPERTY_TYPES = new Set<string>([
  'ClassProperty',
  'ClassPrivateProperty',
]);

/** Whether a source declares an Angular class (component, directive…). */
export const hasAngularClass = (code: string): boolean =>
  /@(?:Component|Directive|Injectable|Pipe)\s*\(/.test(code);

/** Template of a component: inline, or the file of its `templateUrl`. */
type TemplateSource = {
  /** File of a `templateUrl`; absent for an inline template. */
  path?: string;
  code: string;
  /** Offset of the template in the edited source. */
  offset: number;
};

type AngularClass = {
  members: ScriptNode[];
  /** Offset after the `{` of the class body. */
  bodyStart: number;
  /** Signal field holding the content: existing, or added once read. */
  fieldName: string;
  existingField?: { key: string; member: ScriptNode };
  isFieldRead: boolean;
  /** Source of the class, to find the writes to its fields. */
  code: string;
  templates: TemplateSource[];
};

/** Value of a field that is a text whatever is read (`'Hi ' + name`). */
const isTextExpression = (node: ScriptNode | undefined): boolean => {
  switch (node?.type) {
    case 'StringLiteral':
    case 'TemplateLiteral':
      return true;
    case 'ConditionalExpression':
      return (
        isTextExpression(getChild(node, 'consequent')) &&
        isTextExpression(getChild(node, 'alternate'))
      );
    case 'BinaryExpression':
      return (
        getField(node, 'operator') === '+' &&
        (isTextExpression(getChild(node, 'left')) ||
          isTextExpression(getChild(node, 'right')))
      );
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
      return isTextExpression(getChild(node, 'expression'));
    default:
      return false;
  }
};

const isParenthesized = (node: ScriptNode): boolean =>
  (node as { extra?: { parenthesized?: boolean } }).extra?.parenthesized ===
  true;

/** Name of a class member (`title`, `#title`), when it is not computed. */
const getMemberName = (member: ScriptNode): string | undefined => {
  const key = getChild(member, 'key');

  if (getField(member, 'computed')) return undefined;

  return (
    getIdentifierName(key) ??
    getIdentifierName(getChild(key, 'id')) ??
    getStringValue(key)
  );
};

/** Whether the class or a template assigns the field `name`. */
const isFieldWritten = (
  name: string,
  { code, templates }: AngularClass
): boolean => {
  const escapedName = name.replace(/\$/g, '\\$');
  const scriptWrite = new RegExp(
    `this\\.${escapedName}\\s*(?:\\+\\+|--|(?:[-+*/%&|^]|\\*\\*|<<|>>>?|\\?\\?|\\|\\||&&)?=(?!=))|(?:\\+\\+|--)\\s*this\\.${escapedName}(?![\\w$])`
  );
  // `(click)="title = 'x'"` and `[(ngModel)]="title"`
  const templateWrite = new RegExp(
    `\\([\\w.-]+\\)\\s*=\\s*"[^"]*(?<![\\w$.])${escapedName}\\s*=(?!=)|\\[\\([\\w.-]+\\)\\]\\s*=\\s*"\\s*${escapedName}\\s*"`
  );

  return (
    scriptWrite.test(code) ||
    templates.some((template) => templateWrite.test(template.code))
  );
};

/**
 * Edits turning `title = 'Hello'` into `get title() { return …; }`, read on
 * each change detection: the field then follows the locale.
 */
const getFieldGetterEdits = (
  member: ScriptNode,
  code: string
): SourceEdit[] | undefined => {
  const key = getChild(member, 'key');
  const value = getChild(member, 'value');

  if (
    !CLASS_PROPERTY_TYPES.has(member.type) ||
    getField(member, 'static') ||
    getField(member, 'optional') ||
    getField(member, 'definite') ||
    getField(member, 'declare') ||
    getChildren(member, 'decorators').length > 0 ||
    !key ||
    !value ||
    isParenthesized(value) ||
    !isTextExpression(value) ||
    member.start == null ||
    key.start == null ||
    key.end == null ||
    value.start == null ||
    value.end == null
  )
    return undefined;

  const isComputed = getField(member, 'computed') === true;
  const keyStart = isComputed ? code.lastIndexOf('[', key.start) : key.start;
  const keyEnd = isComputed ? code.indexOf(']', key.end) + 1 : key.end;
  const typeAnnotation = getChild(member, 'typeAnnotation');
  const typeCode = typeAnnotation
    ? code.slice(typeAnnotation.start ?? 0, typeAnnotation.end ?? 0)
    : '';
  // A getter cannot be `readonly`
  const readonlyMatch = /\breadonly\s+/.exec(
    code.slice(member.start, keyStart)
  );

  return [
    ...(readonlyMatch
      ? [
          {
            start: member.start + readonlyMatch.index,
            end: member.start + readonlyMatch.index + readonlyMatch[0].length,
            replacement: '',
          },
        ]
      : []),
    { start: keyStart, end: keyStart, replacement: 'get ' },
    { start: keyEnd, end: value.start, replacement: `()${typeCode} { return ` },
    { start: value.end, end: value.end, replacement: '; }' },
  ];
};

/**
 * `: string` for a text field kept as a field: the read of a content field is
 * typed as its text (`'Not started yet'`), which an assignment could not change.
 */
const getFieldTypeEdits = (
  member: ScriptNode,
  code: string
): SourceEdit[] | undefined => {
  const key = getChild(member, 'key');

  if (
    !CLASS_PROPERTY_TYPES.has(member.type) ||
    getChild(member, 'typeAnnotation') ||
    !isTextExpression(getChild(member, 'value')) ||
    key?.end == null
  )
    return undefined;

  const keyEnd = getField(member, 'computed')
    ? code.indexOf(']', key.end) + 1
    : key.end;
  // `label?` and `label!` keep their mark before the type
  const markEnd = /^[?!]/.test(code.slice(keyEnd)) ? keyEnd + 1 : keyEnd;

  return [{ start: markEnd, end: markEnd, replacement: ': string' }];
};

/** Edits turning `label: 'Home'` of an object built once into a getter. */
const getPropertyGetterEdits = (
  node: ScriptNode,
  parent: ScriptNode | undefined,
  code: string
): SourceEdit[] | undefined => {
  const key = getChild(parent, 'key');

  if (
    parent?.type !== 'ObjectProperty' ||
    getChild(parent, 'value') !== node ||
    getField(parent, 'shorthand') ||
    !key ||
    parent.start == null ||
    key.end == null ||
    node.start == null ||
    node.end == null
  )
    return undefined;

  // `[name]: …` keeps its brackets
  const keyEnd = getField(parent, 'computed')
    ? code.indexOf(']', key.end) + 1
    : key.end;

  return [
    { start: parent.start, end: parent.start, replacement: 'get ' },
    { start: keyEnd, end: node.start, replacement: '() { return ' },
    { start: node.end, end: node.end, replacement: '; }' },
  ];
};

/** Inline template of a decorator, when its offsets match its text. */
const getInlineTemplate = (
  node: ScriptNode | undefined,
  code: string
): TemplateSource | undefined => {
  const quasis = getChildren(node, 'quasis');
  const text =
    node?.type === 'TemplateLiteral'
      ? quasis.length === 1
        ? (getField(quasis[0], 'value') as { cooked?: string }).cooked
        : undefined
      : getStringValue(node);

  if (text === undefined || node?.start == null || node.end == null)
    return undefined;

  const offset = node.start + 1;

  // An escape sequence would shift the offsets of the parsed template
  return code.slice(offset, node.end - 1) === text
    ? { code: text, offset }
    : undefined;
};

type ProcessAngularFileOptions = {
  filePath: string;
  code: string;
  /** Key of the file, used when no class reads a dictionary yet. */
  dictionaryKey: string;
  packageName: string;
  configuration: IntlayerConfig;
  unmergedDictionaries: Record<string, unknown>;
  /** `@angular/compiler` of the project; templates are skipped without it. */
  compiler?: AngularTemplateCompiler;
  save?: boolean;
  /** Reads a `templateUrl` file, from the disk by default. */
  readTemplate?: (templatePath: string) => string;
  /** Replace only the texts overlapping this span of `path`. */
  selection?: AngularSourceSpan;
  /** Called with each text found, in the component or a template file. */
  onText?: (text: AngularFoundText) => void;
};

/** A span of the component (`path` is its `filePath`) or of a template file. */
export type AngularSourceSpan = SourceSpan & { path: string };

/** A text found in the component or in a `templateUrl` file. */
export type AngularFoundText = FoundText & { path: string };

export type AngularFileExtraction = {
  extractedContent: Record<string, string>;
  dictionaryKey: string;
  code: string;
  /** Rewritten files of the `templateUrl`s. */
  templateFiles: { path: string; code: string }[];
  createSourceMap: () => SourceMap;
};

/**
 * Extracts the texts of an Angular file: its classes and the templates of its
 * components, inline or in a `templateUrl` file.
 *
 * A class reads its content through a signal field
 * (`content = useIntlayer('key')`): its templates as `content().title`, its
 * methods as `this.content().title.value`. A text field becomes a getter so
 * that it follows the locale. Code without an instance (module, static
 * members, `function`) reads `getIntlayer('key')` when it runs.
 */
export const processAngularFile = ({
  filePath,
  code,
  dictionaryKey: fileDictionaryKey,
  packageName,
  configuration,
  unmergedDictionaries,
  compiler,
  save = false,
  readTemplate = (templatePath) => readFileSync(templatePath, 'utf-8'),
  selection,
  onText,
}: ProcessAngularFileOptions): AngularFileExtraction | null => {
  const ignoreDirectives = getExtractionIgnoreDirectives(code);

  if (ignoreDirectives.isFileIgnored) return null;

  const program = parse(code, {
    sourceType: 'module',
    plugins: getParserPlugins(filePath),
  }).program as unknown as ScriptNode;

  const angularClassByBody = new Map<ScriptNode, AngularClass>();
  const templateFiles: (TemplateSource & { path: string })[] = [];
  /** Source the edits apply to: the file, then its template files. */
  let combinedCode = code;

  walkScript(program, (node) => {
    if (node.type !== 'ClassDeclaration' && node.type !== 'ClassExpression')
      return true;

    const decorator = getChildren(node, 'decorators')
      .map((decoratorNode) => getChild(decoratorNode, 'expression'))
      .find((call) => ANGULAR_CLASS_DECORATORS.has(getCalleeName(call) ?? ''));
    const body = getChild(node, 'body');

    if (!decorator || !body || body.start == null) return true;

    const members = getChildren(body, 'body');
    const existingMember = members.find(
      (member) =>
        member.type === 'ClassProperty' &&
        !getField(member, 'static') &&
        getCalleeName(getChild(member, 'value')) === 'useIntlayer' &&
        getStringValue(getChildren(getChild(member, 'value'), 'arguments')[0])
    );
    const templates: TemplateSource[] = [];

    for (const property of getChildren(
      getChildren(decorator, 'arguments')[0],
      'properties'
    )) {
      const name = getMemberName(property);
      const value = getChild(property, 'value');

      if (name === 'template') {
        const template = getInlineTemplate(value, code);

        if (template) templates.push(template);
        else
          console.warn(
            `Angular extraction: the template of ${filePath} holds escapes or expressions, left untouched.`
          );
      }

      const templateUrl = name === 'templateUrl' && getStringValue(value);
      const templatePath = templateUrl
        ? resolve(dirname(filePath), templateUrl)
        : undefined;

      if (templatePath && existsSync(templatePath)) {
        const known = templateFiles.find(({ path }) => path === templatePath);
        const template = known ?? {
          path: templatePath,
          code: readTemplate(templatePath),
          offset: combinedCode.length + 1,
        };

        if (!known) {
          templateFiles.push(template);
          combinedCode += `\n${template.code}`;
        }

        templates.push(template);
      }
    }

    const takenNames = new Set([
      ...members.map(getMemberName).filter(Boolean),
      ...templates.flatMap(({ code: template }) =>
        getTemplateVariableNames(template)
      ),
    ]);
    let fieldName = existingMember && getMemberName(existingMember);

    for (let index = 1; !fieldName; index++) {
      const candidate = index === 1 ? 'content' : `content${index - 1}`;

      if (!takenNames.has(candidate)) fieldName = candidate;
    }

    angularClassByBody.set(body, {
      members,
      bodyStart: body.start + 1,
      fieldName,
      existingField: existingMember && {
        key: getStringValue(
          getChildren(getChild(existingMember, 'value'), 'arguments')[0]
        )!,
        member: existingMember,
      },
      isFieldRead: false,
      code: code.slice(node.start ?? 0, node.end ?? 0),
      templates,
    });

    return true;
  });

  if (angularClassByBody.size === 0) return null;

  const angularClasses = [...angularClassByBody.values()];
  const classKeys = new Set(
    angularClasses.flatMap(({ existingField }) =>
      existingField ? [existingField.key] : []
    )
  );

  // One dictionary per file: classes reading several cannot share it
  if (classKeys.size > 1) return null;

  const moduleCall = findExistingContentCall(program);
  const dictionaryKey =
    [...classKeys][0] ?? moduleCall?.key ?? fileDictionaryKey;

  const reservedFields = new Set<string>(
    moduleCall ? getReadFieldNames(code, moduleCall) : []
  );

  for (const { existingField, fieldName } of angularClasses) {
    if (!existingField) continue;

    for (const [, field] of combinedCode.matchAll(
      new RegExp(
        `(?<![\\w$])${fieldName.replace(/\$/g, '\\$&')}\\(\\)\\??\\.([\\w$]+)`,
        'g'
      )
    ))
      reservedFields.add(field!);
  }

  const templateIgnoreDirectives = templateFiles.map((template) => ({
    ...template,
    directives: getExtractionIgnoreDirectives(template.code),
  }));

  /** Whether an ignore directive covers an offset of the combined source. */
  const isOffsetIgnored = (offset: number): boolean => {
    const template = templateIgnoreDirectives.findLast(
      (candidate) => offset >= candidate.offset
    );

    return template
      ? template.directives.isOffsetIgnored(offset - template.offset)
      : ignoreDirectives.isOffsetIgnored(offset);
  };

  /** Template file holding an offset of the combined source, if any. */
  const getTemplateFileAt = (offset: number) =>
    templateFiles.findLast((template) => offset >= template.offset);
  const selectedTemplate = templateFiles.find(
    ({ path }) => path === selection?.path
  );
  const selectionOffset =
    selection?.path === filePath ? 0 : selectedTemplate?.offset;

  // A selection in a file the component does not read selects nothing
  if (selection && selectionOffset === undefined) return null;

  const extraction = createComponentExtraction({
    code: combinedCode,
    shouldExtract,
    generateKey,
    isOffsetIgnored,
    reservedFields,
    selection: selection && {
      start: selection.start + (selectionOffset ?? 0),
      end: selection.end + (selectionOffset ?? 0),
    },
    onText:
      onText &&
      (({ start, end, text }) => {
        const template = getTemplateFileAt(start);
        const offset = template?.offset ?? 0;

        onText({
          path: template?.path ?? filePath,
          start: start - offset,
          end: end - offset,
          text,
        });
      }),
  });

  let isModuleReadUsed = false;

  const readFromModule: ContentAccess = (field) => {
    isModuleReadUsed = true;

    return `getIntlayer('${dictionaryKey}').${field}`;
  };

  const getFieldReader =
    (angularClass: AngularClass, prefix: string): ContentAccess =>
    (field) => {
      angularClass.isFieldRead = true;

      return `${prefix}${angularClass.fieldName}().${field}`;
    };

  const moduleResolution: TextResolution = {
    getContentAccess: readFromModule,
    textSuffix: '.value',
  };

  /** Whether the field is built before `member` reads it. */
  const isFieldBuiltBefore = (
    { existingField, members }: AngularClass,
    member: ScriptNode
  ): boolean =>
    !existingField ||
    members.indexOf(existingField.member) < members.indexOf(member);

  const resolveText = (
    node: ScriptNode,
    ancestors: ScriptAncestors
  ): TextResolution => {
    const parent = ancestors.at(-1);
    const classIndex = ancestors.findLastIndex((ancestor) =>
      angularClassByBody.has(ancestor)
    );
    const angularClass =
      classIndex === -1
        ? undefined
        : angularClassByBody.get(ancestors[classIndex]!);
    const member = ancestors[classIndex + 1];

    if (!angularClass || !member || getField(member, 'static')) {
      // Run later, or built once: only a getter follows the locale
      if (ancestors.some(({ type }) => /Function|Method/.test(type)))
        return moduleResolution;

      return {
        ...moduleResolution,
        edits: getPropertyGetterEdits(node, parent, code),
      };
    }

    const innerAncestors = ancestors.slice(classIndex + 2);

    if (innerAncestors.some(({ type }) => OWN_THIS_FUNCTION_TYPES.has(type)))
      return moduleResolution;

    const instanceResolution: TextResolution = {
      getContentAccess: getFieldReader(angularClass, 'this.'),
      textSuffix: '.value',
    };

    if (
      member.type.endsWith('Method') ||
      innerAncestors.some(({ type }) => type === 'ArrowFunctionExpression')
    )
      return instanceResolution;

    // Built with the instance
    const memberName = getMemberName(member);
    const fieldGetterEdits =
      memberName && !isFieldWritten(memberName, angularClass)
        ? getFieldGetterEdits(member, code)
        : undefined;

    if (fieldGetterEdits)
      return { ...instanceResolution, edits: fieldGetterEdits };

    // A getter of an object has the object as `this`
    const propertyGetterEdits = getPropertyGetterEdits(node, parent, code);

    if (propertyGetterEdits)
      return { ...moduleResolution, edits: propertyGetterEdits };

    return {
      ...(isFieldBuiltBefore(angularClass, member)
        ? instanceResolution
        : moduleResolution),
      edits: getFieldTypeEdits(member, code),
    };
  };

  if (compiler) {
    for (const angularClass of angularClasses) {
      for (const template of angularClass.templates) {
        const isParsed = addAngularTemplate({
          compiler,
          extraction,
          template: template.code,
          offset: template.offset,
          code: combinedCode,
          templateUrl: template.path ?? filePath,
          isOffsetIgnored,
          isExtractedAttribute: (elementName, attributeName, value) =>
            isTranslatableAttribute(elementName, attributeName, value, {
              attributes: configuration.compiler?.extractAttributes,
              componentProps: configuration.compiler?.extractComponentProps,
            }),
          parseExpression: (expression) =>
            parseExpression(expression, {
              plugins: ['typescript'],
            }) as unknown as ScriptNode,
          getContentAccess: getFieldReader(angularClass, ''),
        });

        if (!isParsed)
          console.warn(
            `Angular extraction: could not parse the template of ${template.path ?? filePath}, left untouched.`
          );
      }
    }
  } else if (angularClasses.some(({ templates }) => templates.length > 0)) {
    console.warn(
      'Angular extraction: install @angular/compiler to extract the templates.'
    );
  }

  extraction.addScript(program, { resolveText });

  const { content, edits } = extraction.finish(
    readFromModule,
    (generated, reserved) =>
      getStableContentKeys(
        generated,
        [unmergedDictionaries[dictionaryKey] ?? []].flat() as Dictionary[],
        configuration.internationalization?.defaultLocale,
        reserved
      )
  );

  if (edits.length === 0) return null;

  const scriptEdits = edits.filter(({ start }) => start <= code.length);

  for (const angularClass of angularClasses) {
    if (!angularClass.isFieldRead || angularClass.existingField) continue;

    scriptEdits.push({
      start: angularClass.bodyStart,
      end: angularClass.bodyStart,
      replacement: `\n  ${angularClass.fieldName} = useIntlayer('${dictionaryKey}');${angularClass.members.length === 0 ? '\n' : ''}`,
    });
  }

  const importedNames = [
    ...(isModuleReadUsed && !isImported(program, 'getIntlayer')
      ? ['getIntlayer']
      : []),
    ...(angularClasses.some(
      ({ isFieldRead, existingField }) => isFieldRead && !existingField
    ) && !isImported(program, 'useIntlayer')
      ? ['useIntlayer']
      : []),
  ];
  const statements = getChildren(program, 'body');
  // Joins `import { useIntlayer } from 'angular-intlayer'` when there is one
  const lastPackageSpecifier = statements
    .filter(
      (statement) =>
        statement.type === 'ImportDeclaration' &&
        getField(statement, 'importKind') !== 'type' &&
        getStringValue(getChild(statement, 'source')) === packageName
    )
    .flatMap((statement) => getChildren(statement, 'specifiers'))
    .findLast((specifier) => specifier.type === 'ImportSpecifier');

  if (importedNames.length > 0 && lastPackageSpecifier?.end != null) {
    scriptEdits.push({
      start: lastPackageSpecifier.end,
      end: lastPackageSpecifier.end,
      replacement: `, ${importedNames.join(', ')}`,
    });
  } else if (importedNames.length > 0) {
    const firstStatementStart = statements[0]?.start ?? code.length;

    scriptEdits.push({
      start: firstStatementStart,
      end: firstStatementStart,
      replacement: `import { ${importedNames.join(', ')} } from '${packageName}';\n`,
    });
  }

  const magic = new MagicString(code);

  applySourceEdits(magic, scriptEdits);

  const rewrittenTemplates = templateFiles.flatMap((template) => {
    const templateEnd = template.offset + template.code.length;
    const templateEdits = edits
      .filter(({ start }) => start >= template.offset && start <= templateEnd)
      .map((edit) => ({
        ...edit,
        start: edit.start - template.offset,
        end: edit.end - template.offset,
      }));

    if (templateEdits.length === 0) return [];

    const templateMagic = new MagicString(template.code);

    applySourceEdits(templateMagic, templateEdits);

    return [{ path: template.path, code: templateMagic.toString() }];
  });

  const result: AngularFileExtraction = {
    extractedContent: content,
    dictionaryKey,
    code: magic.toString(),
    templateFiles: rewrittenTemplates,
    createSourceMap: () =>
      magic.generateMap({ source: filePath, includeContent: true }),
  };

  if (save) {
    writeFileSync(filePath, result.code);

    for (const template of rewrittenTemplates) {
      writeFileSync(template.path, template.code);
      runFormatCommand(template.path, configuration);
    }
  }

  return result;
};
