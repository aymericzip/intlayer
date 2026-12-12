import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { getAppLogger } from '@intlayer/config/logger';
import { getIsApplicationFile } from '@intlayer/config/navigationAliases';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Plugin } from 'vite';
import { localizeAnchors } from './localizeAnchors';

/** Returns the offsets of the `<a>` elements of an `.astro` source. */
export type AnchorFinder = (source: string) => Promise<number[]>;

/** AST node of either Astro compiler, read loosely: only `<a>` elements matter. */
type AstNode = { [key: string]: unknown };

/** `parse` of `@astrojs/compiler-rs` (Astro 7+): ESTree with JSX, UTF-16 offsets. */
type RustParse = (source: string) => { ast: unknown };

/** `parse` of `@astrojs/compiler` (Astro 6 and older): UTF-8 byte offsets. */
type GoParse = (
  source: string,
  options: { position: boolean }
) => Promise<{ ast: unknown }>;

/** Whether a source may hold an `<a>` element, before parsing it. */
const ANCHOR_PATTERN = /<a[\s/>]/;

const isAstNode = (value: unknown): value is AstNode =>
  typeof value === 'object' && value !== null;

/** Offsets of the `<a>` elements of a `@astrojs/compiler-rs` AST. */
const findRustAnchors = (ast: unknown): number[] => {
  const anchorStarts: number[] = [];
  const pending: unknown[] = [ast];

  while (pending.length > 0) {
    const node = pending.pop();

    if (Array.isArray(node)) {
      pending.push(...node);
      continue;
    }

    if (!isAstNode(node)) continue;

    const opening = node.openingElement;

    if (
      node.type === 'JSXElement' &&
      isAstNode(opening) &&
      isAstNode(opening.name) &&
      opening.name.type === 'JSXIdentifier' &&
      opening.name.name === 'a' &&
      typeof opening.start === 'number'
    ) {
      anchorStarts.push(opening.start);
    }

    pending.push(...Object.values(node));
  }

  return anchorStarts;
};

/** Offsets of the `<a>` elements of a `@astrojs/compiler` AST, as string indices. */
const findGoAnchors = (source: string, ast: unknown): number[] => {
  const buffer = Buffer.from(source);
  const anchorStarts: number[] = [];
  const pending: unknown[] = [ast];

  while (pending.length > 0) {
    const node = pending.pop();

    if (!isAstNode(node)) continue;

    const { position } = node;
    const start = isAstNode(position) ? position.start : undefined;

    if (
      node.type === 'element' &&
      node.name === 'a' &&
      isAstNode(start) &&
      typeof start.offset === 'number'
    ) {
      anchorStarts.push(buffer.toString('utf8', 0, start.offset).length);
    }

    if (Array.isArray(node.children)) pending.push(...node.children);
  }

  return anchorStarts;
};

/** Imports `specifier` as resolved from `resolveFrom`, or `undefined`. */
const importFrom = async (
  resolveFrom: string,
  specifier: string
): Promise<AstNode | undefined> => {
  try {
    const resolvedPath = createRequire(resolveFrom).resolve(specifier);

    return (await import(pathToFileURL(resolvedPath).href)) as AstNode;
  } catch {
    return undefined;
  }
};

/**
 * Finds the `<a>` elements with the compiler of the project's own Astro:
 * `@astrojs/compiler-rs` since Astro 7, `@astrojs/compiler` before.
 *
 * @returns `undefined` when no Astro compiler can be loaded.
 */
export const loadAnchorFinder = async (
  root: string
): Promise<AnchorFinder | undefined> => {
  let astroPackagePath: string;

  try {
    astroPackagePath = createRequire(join(root, 'package.json')).resolve(
      'astro/package.json'
    );
  } catch {
    return undefined;
  }

  const rustCompiler = await importFrom(
    astroPackagePath,
    '@astrojs/compiler-rs'
  );

  if (typeof rustCompiler?.parse === 'function') {
    const parse = rustCompiler.parse as RustParse;

    return async (source) => findRustAnchors(parse(source).ast);
  }

  const goCompiler = await importFrom(astroPackagePath, '@astrojs/compiler');
  const goParse =
    goCompiler?.parse ??
    (isAstNode(goCompiler?.default) ? goCompiler.default.parse : undefined);

  if (typeof goParse === 'function') {
    const parse = goParse as GoParse;

    return async (source) =>
      findGoAnchors(source, (await parse(source, { position: true })).ast);
  }

  return undefined;
};

/**
 * Localizes the `<a>` elements of the application's `.astro` files: their
 * `href` follows the locale of the page they render in, `hreflang` naming
 * the locale of links to another language.
 *
 * Rewrites the source before Astro compiles it, so the native `<a>` stays
 * in the code and its types.
 */
export const intlayerAnchorNavigation = (
  configuration: IntlayerConfig
): Plugin => {
  let root = process.cwd();
  let anchorFinder: Promise<AnchorFinder | undefined> | undefined;

  const getAnchorFinder = (): Promise<AnchorFinder | undefined> => {
    anchorFinder ??= loadAnchorFinder(root).then((finder) => {
      if (!finder) {
        getAppLogger(configuration)(
          'navigation: no Astro compiler found, the <a> links of .astro files are not localized.',
          { level: 'warn' }
        );
      }

      return finder;
    });

    return anchorFinder;
  };

  return {
    name: 'astro-intlayer-anchor-navigation',
    enforce: 'pre',

    configResolved: (config) => {
      root = config.root;
    },

    transform: {
      // Ahead of Astro, which compiles the template in its own transform
      order: 'pre',
      filter: { id: /\.astro$/ },
      async handler(code, id) {
        if (
          !id.endsWith('.astro') ||
          !getIsApplicationFile(id) ||
          // Astro serves an empty module to the browser
          this.environment?.config.consumer === 'client' ||
          !ANCHOR_PATTERN.test(code)
        ) {
          return null;
        }

        const findAnchors = await getAnchorFinder();

        if (!findAnchors) return null;

        let anchorStarts: number[];

        try {
          anchorStarts = await findAnchors(code);
        } catch {
          // Astro reports the syntax error when it compiles the file
          return null;
        }

        return (
          localizeAnchors(
            code,
            anchorStarts.filter((start) => code.startsWith('<a', start)),
            id
          ) ?? null
        );
      },
    },
  };
};
