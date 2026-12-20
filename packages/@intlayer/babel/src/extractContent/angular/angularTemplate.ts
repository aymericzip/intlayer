import {
  type ComponentExtraction,
  type ContentAccess,
  collapseHtmlWhitespace,
  type ScriptNode,
  type TextPart,
  trimHtmlWhitespaceSpan,
} from '@intlayer/config/extract';

/** Offsets of a template node, as `@angular/compiler` reports them. */
type AngularSourceSpan = { start: { offset: number }; end: { offset: number } };

/** Parsed template expression (`ASTWithSource`). */
type AngularExpression = {
  ast?: {
    /** Static parts of an interpolation (`Hello {{ name }}`). */
    strings?: string[];
    expressions?: { sourceSpan: { start: number; end: number } }[];
  };
};

/** Node of a parsed template, read across Angular versions. */
export type AngularTemplateNode = {
  sourceSpan: AngularSourceSpan;
  name?: string;
  tagName?: string | null;
  value?: string | AngularExpression;
  valueSpan?: AngularSourceSpan;
  /** Binding type of an input: 0 property, 1 attribute, then class, style… */
  type?: number;
  attributes?: AngularTemplateNode[];
  inputs?: AngularTemplateNode[];
  children?: AngularTemplateNode[];
  /** Angular i18n metadata, set by an `i18n` or `i18n-<name>` attribute. */
  i18n?: unknown;
};

type TemplateNodeClass = abstract new (...args: never[]) => object;

/** The part of `@angular/compiler` the extraction reads. */
export type AngularTemplateCompiler = {
  parseTemplate: (
    template: string,
    templateUrl: string,
    options?: { preserveWhitespaces?: boolean }
  ) => {
    nodes: AngularTemplateNode[];
    errors?: { msg: string }[] | null;
  };
  TmplAstText: TemplateNodeClass;
  TmplAstBoundText: TemplateNodeClass;
  TmplAstElement: TemplateNodeClass;
  TmplAstTemplate: TemplateNodeClass;
  TmplAstIcu: TemplateNodeClass;
  /** Angular 18.1 and later. */
  TmplAstLetDeclaration?: TemplateNodeClass;
};

/** Fields of a block (`@if`, `@for`, `@switch`, `@defer`) holding template nodes. */
const BLOCK_FIELDS = [
  'children',
  'branches',
  'cases',
  'groups',
  'empty',
  'placeholder',
  'loading',
  'error',
] as const;

/** Binding types of an input whose value is copy: property and attribute. */
const TEXT_BINDING_TYPES = new Set<number | undefined>([0, 1]);

/** `app-card` → `AppCard`, the name a component prop rule is written with. */
const toPascalCase = (tagName: string): string =>
  tagName.replace(/(?:^|-)([a-z\d])/g, (_match, character: string) =>
    character.toUpperCase()
  );

type AngularTemplateOptions = {
  compiler: AngularTemplateCompiler;
  extraction: ComponentExtraction;
  /** Template source, as the compiler parses it. */
  template: string;
  /** Offset of the template in the source being edited. */
  offset: number;
  /** Source being edited, the template included. */
  code: string;
  templateUrl: string;
  isOffsetIgnored: (offset: number) => boolean;
  isExtractedAttribute: (
    elementName: string | undefined,
    attributeName: string,
    value: string
  ) => boolean;
  parseExpression: (expression: string) => ScriptNode;
  /** Read of a field from the template (`content().title`). */
  getContentAccess: ContentAccess;
};

/**
 * Adds the texts of an Angular template to an extraction: text, attributes,
 * interpolations and the strings of bound expressions.
 *
 * @returns Whether the template could be parsed.
 */
export const addAngularTemplate = ({
  compiler,
  extraction,
  template,
  offset,
  code,
  templateUrl,
  isOffsetIgnored,
  isExtractedAttribute,
  parseExpression,
  getContentAccess,
}: AngularTemplateOptions): boolean => {
  const { nodes, errors } = compiler.parseTemplate(template, templateUrl, {
    preserveWhitespaces: true,
  });

  if (errors?.length) return false;

  /** Extracts the strings of an expression between two offsets. */
  const addExpression = (start: number, end: number, textSuffix = ''): void => {
    const source = code.slice(start, end);

    if (!/['"`]/.test(source)) return;

    try {
      extraction.addScript(parseExpression(`(${source})`), {
        offset: start - 1,
        getContentAccess,
        resolveText: () => ({ textSuffix }),
      });
    } catch {
      // Pipe arguments (`date:'short'`) are not JavaScript: left untouched
    }
  };

  /** Parts of an interpolation, its expressions kept in place. */
  const getInterpolationParts = ({
    strings = [],
    expressions = [],
  }: NonNullable<AngularExpression['ast']>): TextPart[] =>
    strings.flatMap((text, index): TextPart[] => {
      const expression = expressions[index];

      if (!expression) return [{ text: collapseHtmlWhitespace(text) }];

      const start = offset + expression.sourceSpan.start;
      const end = offset + expression.sourceSpan.end;

      return [
        { text: collapseHtmlWhitespace(text) },
        { expression: code.slice(start, end), start, end },
      ];
    });

  const addExpressionsOf = (
    interpolation: NonNullable<AngularExpression['ast']>,
    textSuffix?: string
  ): void => {
    for (const { sourceSpan } of interpolation.expressions ?? [])
      addExpression(
        offset + sourceSpan.start,
        offset + sourceSpan.end,
        textSuffix
      );
  };

  const addAttributes = (element: AngularTemplateNode): void => {
    const elementName = element.name?.includes('-')
      ? toPascalCase(element.name)
      : (element.name ?? undefined);
    for (const attribute of element.attributes ?? []) {
      const { name = '', value, sourceSpan } = attribute;
      const start = offset + sourceSpan.start.offset;

      if (
        typeof value !== 'string' ||
        attribute.i18n ||
        isOffsetIgnored(start) ||
        !isExtractedAttribute(elementName, name, value)
      )
        continue;

      extraction.addText(
        value,
        start,
        offset + sourceSpan.end.offset,
        { prefix: `[${name}]="`, suffix: '.value"' },
        getContentAccess
      );
    }

    for (const input of element.inputs ?? []) {
      const { name = '', value, sourceSpan, valueSpan, type, i18n } = input;
      const start = offset + sourceSpan.start.offset;
      const interpolation = typeof value === 'object' ? value.ast : undefined;

      if (
        !interpolation ||
        !valueSpan ||
        !TEXT_BINDING_TYPES.has(type) ||
        i18n ||
        isOffsetIgnored(start)
      )
        continue;

      const valueSource = code.slice(
        offset + valueSpan.start.offset,
        offset + valueSpan.end.offset
      );

      if (!isExtractedAttribute(elementName, name, valueSource)) continue;

      // `title="Hello {{ name }}"`: the whole attribute becomes a binding
      if (interpolation.strings && code[start] !== '[') {
        extraction.addInsertion(
          getInterpolationParts(interpolation),
          start,
          offset + sourceSpan.end.offset,
          { prefix: `[${name}]="`, suffix: '"' },
          getContentAccess
        );
        addExpressionsOf(interpolation, '.value');
        continue;
      }

      addExpression(
        offset + valueSpan.start.offset,
        offset + valueSpan.end.offset,
        '.value'
      );
    }
  };

  /**
   * Whether the content of an element is kept as is: not translated, not
   * bound, or translated by Angular i18n.
   */
  const isContentSkipped = (element: AngularTemplateNode): boolean =>
    Boolean(element.i18n) ||
    (element.attributes ?? []).some(
      ({ name, value }) =>
        name === 'ngNonBindable' || (name === 'translate' && value === 'no')
    ) ||
    isOffsetIgnored(offset + element.sourceSpan.start.offset);

  const walk = (node: AngularTemplateNode): void => {
    const start = offset + node.sourceSpan.start.offset;
    const end = offset + node.sourceSpan.end.offset;

    if (node instanceof compiler.TmplAstIcu) return;

    if (node instanceof compiler.TmplAstText) {
      const span = trimHtmlWhitespaceSpan(code, start, end);

      if (!isOffsetIgnored(span.start))
        extraction.addText(
          collapseHtmlWhitespace(String(node.value)),
          span.start,
          span.end,
          { prefix: '{{ ', suffix: ' }}' },
          getContentAccess
        );
      return;
    }

    if (node instanceof compiler.TmplAstBoundText) {
      const interpolation =
        typeof node.value === 'object' ? node.value.ast : undefined;

      if (!interpolation) return;

      const span = trimHtmlWhitespaceSpan(code, start, end);

      if (!isOffsetIgnored(span.start))
        extraction.addInsertion(
          getInterpolationParts(interpolation),
          span.start,
          span.end,
          { prefix: '{{ ', suffix: ' }}' },
          getContentAccess
        );
      addExpressionsOf(interpolation);
      return;
    }

    if (
      compiler.TmplAstLetDeclaration &&
      node instanceof compiler.TmplAstLetDeclaration &&
      node.valueSpan
    ) {
      addExpression(
        offset + node.valueSpan.start.offset,
        offset + node.valueSpan.end.offset
      );
      return;
    }

    const isElement = node instanceof compiler.TmplAstElement;
    // `<p *ngIf>` is a template repeating the attributes of its element
    const isNgTemplate =
      node instanceof compiler.TmplAstTemplate &&
      node.tagName === 'ng-template';

    if (isElement || isNgTemplate) {
      if (isContentSkipped(node)) return;

      addAttributes(node);
    }

    for (const field of BLOCK_FIELDS) {
      const value = (node as Record<string, unknown>)[field];
      const children = Array.isArray(value) ? value : value ? [value] : [];

      for (const child of children as AngularTemplateNode[]) walk(child);
    }
  };

  nodes.forEach(walk);

  return true;
};

/**
 * Variables a template declares (`@for (item of …)`, `let-row`, `#input`,
 * `@let total`), which hide the component's members of the same name.
 */
export const getTemplateVariableNames = (template: string): string[] =>
  [
    ...template.matchAll(
      /(?:@for\s*\(\s*|@let\s+|\blet[-\s]+|#|\bas\s+)([\p{L}_$][\p{L}\p{N}_$]*)/gu
    ),
  ].map((match) => match[1]!);
