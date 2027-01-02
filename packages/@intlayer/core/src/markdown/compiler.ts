import {
  createDocument,
  createElement,
  getDocument,
  renderText,
  runInDocument,
  slugifyText,
} from './document';
import { createState } from './parser';
import { parseCurrentDocument, renderNodes } from './rules';
import type {
  CompileOptions,
  MarkdownContext,
  MarkdownOptions,
  MarkdownRuntime,
  ParsedMarkdown,
} from './types';

const wrap = (tag: string, children: unknown): unknown =>
  createElement(tag, { key: 'outer' }, children);

/** Outer node of a document: its only child, or a wrapper around its children. */
const renderOuterNode = (
  { ast, inline }: ParsedMarkdown,
  options: MarkdownOptions
): unknown => {
  const counter = { blockCount: 0 };
  const outputs = renderNodes(ast, createState(inline), counter);

  while (outputs.length) {
    const lastOutput = outputs[outputs.length - 1];

    if (typeof lastOutput !== 'string' || lastOutput.trim()) break;

    outputs.pop();
  }

  if (options.wrapper === null) return outputs;

  const wrapper = options.wrapper ?? (inline ? 'span' : 'div');

  if (outputs.length > 1 || options.forceWrapper) return wrap(wrapper, outputs);
  if (!outputs.length) return wrap(wrapper, null);

  const [output] = outputs;

  if (typeof output !== 'string') {
    return Array.isArray(output) ? wrap(wrapper, output) : output;
  }

  if (inline) return wrap('span', output);

  // Block content is a string only with a string runtime (vanilla, Lit…): its
  // blocks merged into one HTML string. Wrapped like the elements of other
  // runtimes: alone as is, several in the wrapper.
  return counter.blockCount > 1 ? wrap(wrapper, output) : output;
};

/** Renders the current document, followed by its footnotes. */
const renderCurrentDocument = (parsed: ParsedMarkdown): unknown => {
  const { footnotes, options } = getDocument();
  const outerNode = renderOuterNode(parsed, options);

  if (!footnotes.length) return outerNode;

  return createElement(
    'div',
    null,
    outerNode,
    createElement(
      'footer',
      { key: 'footer' },
      ...footnotes.map(({ identifier, parsedAst = [] }) =>
        createElement(
          'div',
          { id: slugifyText(identifier), key: identifier },
          renderText(identifier),
          renderNodes(parsedAst, createState(true))
        )
      )
    )
  );
};

/** Parses a markdown source, to render it later with `renderMarkdownAst`. */
export const parseMarkdown = (
  markdown: string = '',
  ctx: MarkdownContext<any>,
  options: MarkdownOptions = {}
): ParsedMarkdown =>
  runInDocument(createDocument(ctx, options), () =>
    parseCurrentDocument(markdown)
  );

/** Renders a tree parsed by `parseMarkdown`, as many times as needed. */
export const renderMarkdownAst = (
  parsed: ParsedMarkdown,
  ctx: MarkdownContext<any>,
  options: MarkdownOptions = {}
): unknown => {
  // Content still loading: `loadingContentPlaceholder` returns itself for any key
  if ((parsed as { ast?: unknown } | undefined)?.ast === parsed && parsed) {
    return '';
  }

  const { footnotes = [], references = {} } = parsed;

  return runInDocument({ ctx, options, footnotes, references }, () =>
    renderCurrentDocument(parsed)
  );
};

/** Parses and renders a markdown source. */
export const compile = (
  markdown: string = '',
  ctx: MarkdownContext<any>,
  options: MarkdownOptions = {}
): unknown => {
  if (typeof markdown !== 'string') {
    if (process.env.NODE_ENV !== 'production') {
      console.error(
        'intlayer: the first argument must be a string. Received',
        typeof markdown
      );
    }
    throw new Error('intlayer: the first argument must be a string');
  }

  const document = createDocument(ctx, options);

  return runInDocument(document, () =>
    renderCurrentDocument(parseCurrentDocument(markdown))
  );
};

export const createCompiler =
  (ctx: MarkdownContext<any>) =>
  (markdown: string, options?: MarkdownOptions): unknown =>
    compile(markdown, ctx, options);

export const compileWithOptions = (
  markdown: string,
  runtime: MarkdownRuntime,
  options: CompileOptions<any> = {}
): unknown => {
  const {
    components,
    namedCodesToUnicode,
    sanitizer,
    slugify,
    ...compilerOptions
  } = options;

  return compile(
    markdown,
    { runtime, components, namedCodesToUnicode, sanitizer, slugify },
    compilerOptions
  );
};
