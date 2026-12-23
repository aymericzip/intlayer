#!/usr/bin/env bun

/**
 * Rewrites Tailwind classes to their canonical form, the one suggested by the
 * `suggestCanonicalClasses` diagnostic of the Tailwind editor extension.
 *
 * Usage: bun scripts/fix-tailwind-classes.ts [--check]
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { rootDirectory } from './npm-release-utils.ts';

type Canonicalize = (className: string) => string;

type TailwindProject = {
  directory: string;
  stylesheet: string;
  /**
   * Root font size in pixels. Leave it out when the root is not 16px: turning
   * pixels into scale steps would then change the rendered size.
   */
  rootFontSize?: number;
};

type DesignSystem = {
  canonicalizeCandidates: (
    candidates: string[],
    options: { rem?: number; collapse: boolean }
  ) => string[];
};

type TailwindNode = {
  __unstable__loadDesignSystem: (
    css: string,
    options: { base: string }
  ) => Promise<DesignSystem>;
};

type Replacement = { start: number; end: number; className: string };

/** Studio and marketplace use a 12px root, and share the design system. */
const workspaceProjects: TailwindProject[] = [
  { directory: 'apps/studio', stylesheet: 'src/styles.css' },
  { directory: 'apps/marketplace', stylesheet: 'src/styles.css' },
  {
    directory: 'packages/@intlayer/design-system',
    stylesheet: 'styles/globals.css',
  },
  {
    directory: 'packages/@intlayer/chrome-extension',
    stylesheet: 'src/popup/popup.css',
  },
  {
    directory: 'packages/intlayer-editor/client',
    stylesheet: 'src/index.css',
  },
  {
    directory: 'apps/website',
    stylesheet: 'src/globals.css',
    rootFontSize: 16,
  },
  {
    directory: 'apps/showcase',
    stylesheet: 'src/styles.css',
    rootFontSize: 16,
  },
];

/** Generated files, and a captured page styled by its own stylesheet. */
const ignoredFilePattern =
  /routeTree\.gen|BlogPage\/template\.html$|(^|\/)(dist|out|\.intlayer|\.next|\.swc|node_modules)\//;

const sourceGlobs = ['ts', 'tsx', 'js', 'jsx', 'mjs', 'vue', 'svelte', 'astro']
  .concat('html')
  .map((extension) => `*.${extension}`);

const classNamePattern = /^(class|classes|classList|\w*ClassName|className)$/;
const classVariablePattern = /(class|classes|className|classNames)$/i;
const classFunctionPattern = /^(cn|clsx|cva|cx|tv|twMerge|classNames)$/;
const classListMethodPattern = /\.classList\.(add|remove|toggle)$/;
const markupAttributePattern =
  /(?<![\w-])([:@]?(?:class|className|\[class\]|\[ngClass\]))\s*=\s*("[^"]*"|'[^']*')/g;
const quotedStringPattern = /(['"`])((?:(?!\1)[^\\$])*)\1/g;

const isClassContext = (node: ts.Node, inherited: boolean): boolean => {
  if (ts.isJsxAttribute(node)) {
    return classNamePattern.test(node.name.getText());
  }
  if (ts.isPropertyAssignment(node)) {
    const propertyName = node.name.getText().replace(/['"]/g, '');
    return inherited || classNamePattern.test(propertyName);
  }
  if (ts.isCallExpression(node)) {
    const callee = node.expression.getText();
    return (
      inherited ||
      classFunctionPattern.test(callee) ||
      classListMethodPattern.test(callee)
    );
  }
  if (ts.isBinaryExpression(node)) {
    // `size === 'start-0'` compares a value, it does not declare a class
    if (/^[!=]==?$/.test(node.operatorToken.getText())) return false;

    return (
      inherited ||
      (node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        node.left.getText().endsWith('.className'))
    );
  }
  if (ts.isVariableDeclaration(node)) {
    return inherited || classVariablePattern.test(node.name.getText());
  }

  return inherited;
};

/** Rewrites the classes of a source file, leaving every other string as is. */
export const rewriteClasses = (
  filePath: string,
  source: string,
  canonicalize: Canonicalize
): string => {
  const replacements = new Map<number, Replacement>();

  /** An open side touches an interpolation: its class name is incomplete. */
  const visitClassList = (
    start: number,
    end: number,
    isStartOpen = false,
    isEndOpen = false
  ): void => {
    for (const match of source.slice(start, end).matchAll(/\S+/g)) {
      const [className] = match;
      const classStart = start + match.index;
      const classEnd = classStart + className.length;
      const isPartial =
        (isStartOpen && classStart === start) ||
        (isEndOpen && classEnd === end);

      if (isPartial || /\\|&\w+;/.test(className)) continue;

      const canonicalClassName = canonicalize(className);

      if (canonicalClassName !== className) {
        replacements.set(classStart, {
          start: classStart,
          end: classEnd,
          className: canonicalClassName,
        });
      }
    }
  };

  const visitQuotedStrings = (start: number, expression: string): void => {
    for (const match of expression.matchAll(quotedStringPattern)) {
      const contentStart = start + match.index + 1;
      visitClassList(contentStart, contentStart + (match[2]?.length ?? 0));
    }
  };

  const visitMarkup = (start: number, end: number): void => {
    for (const match of source
      .slice(start, end)
      .matchAll(markupAttributePattern)) {
      const [attribute, name = '', quotedValue = ''] = match;
      const value = quotedValue.slice(1, -1);
      const valueStart =
        start + match.index + attribute.length - quotedValue.length + 1;

      if (/^[:[]/.test(name)) {
        visitQuotedStrings(valueStart, value);
        continue;
      }

      let offset = 0;

      for (const interpolation of value.matchAll(/\$?\{[^{}]*\}/g)) {
        const interpolationStart = valueStart + interpolation.index;
        visitClassList(
          valueStart + offset,
          interpolationStart,
          offset > 0,
          true
        );
        visitQuotedStrings(interpolationStart, interpolation[0]);
        offset = interpolation.index + interpolation[0].length;
      }

      visitClassList(
        valueStart + offset,
        valueStart + value.length,
        offset > 0
      );
    }
  };

  const visitNode = (node: ts.Node, inherited: boolean): void => {
    const isClass = isClassContext(node, inherited);

    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (isClass) visitClassList(node.getStart() + 1, node.end - 1);
      else if (ts.isNoSubstitutionTemplateLiteral(node)) {
        visitMarkup(node.getStart(), node.end);
      }
      return;
    }

    if (ts.isTemplateExpression(node)) {
      if (isClass) {
        visitClassList(
          node.head.getStart() + 1,
          node.head.end - 2,
          false,
          true
        );

        for (const { literal } of node.templateSpans) {
          const isTail = ts.isTemplateTail(literal);
          visitClassList(
            literal.getStart() + 1,
            literal.end - (isTail ? 1 : 2),
            true,
            !isTail
          );
        }
      } else visitMarkup(node.getStart(), node.end);
    }

    ts.forEachChild(node, (child) => visitNode(child, isClass));
  };

  if (/\.(vue|svelte|astro|html)$/.test(filePath)) {
    visitMarkup(0, source.length);
  } else {
    const scriptKind = filePath.endsWith('x')
      ? ts.ScriptKind.TSX
      : ts.ScriptKind.TS;
    visitNode(
      ts.createSourceFile(
        filePath,
        source,
        ts.ScriptTarget.Latest,
        true,
        scriptKind
      ),
      false
    );
  }

  return [...replacements.values()]
    .sort((first, second) => second.start - first.start)
    .reduce(
      (output, { start, end, className }) =>
        output.slice(0, start) + className + output.slice(end),
      source
    );
};

/** Lists the tracked and untracked files matching the globs. */
const listFiles = (globs: string[]): string[] => {
  const result = spawnSync(
    'git',
    ['ls-files', '-z', '-co', '--exclude-standard', '--', ...globs],
    { cwd: rootDirectory, encoding: 'utf8', maxBuffer: 1024 ** 3 }
  );

  if (result.status !== 0) {
    throw new Error(`Failed to list the source files: ${result.stderr}`);
  }

  return result.stdout
    .split('\0')
    .filter(
      (filePath) =>
        filePath &&
        !ignoredFilePattern.test(filePath) &&
        existsSync(join(rootDirectory, filePath))
    );
};

const getExampleProjects = (): TailwindProject[] =>
  listFiles(['examples/**/*.css'])
    .filter((filePath) =>
      /@import ['"]tailwindcss/.test(
        readFileSync(join(rootDirectory, filePath), 'utf8')
      )
    )
    .map((filePath) => {
      const directory = filePath.split('/').slice(0, 2).join('/');

      return {
        directory,
        stylesheet: filePath.slice(directory.length + 1),
        rootFontSize: 16,
      };
    });

/** Resolves the Tailwind loader through the Vite plugin the apps depend on. */
const loadTailwind = async (): Promise<TailwindNode> => {
  const websiteRequire = createRequire(
    join(rootDirectory, 'apps/website/package.json')
  );
  const pluginRequire = createRequire(
    websiteRequire.resolve('@tailwindcss/vite')
  );
  const loaderPath = pluginRequire.resolve('@tailwindcss/node');

  return import(pathToFileURL(loaderPath).href);
};

const createCanonicalizer = async (
  tailwind: TailwindNode,
  { directory, stylesheet, rootFontSize }: TailwindProject
): Promise<Canonicalize> => {
  const stylesheetPath = join(rootDirectory, directory, stylesheet);
  const designSystem = await tailwind.__unstable__loadDesignSystem(
    readFileSync(stylesheetPath, 'utf8'),
    { base: dirname(stylesheetPath) }
  );
  const cache = new Map<string, string>();

  return (className) => {
    const cached = cache.get(className);
    if (cached !== undefined) return cached;

    const [canonicalClassName = className] =
      designSystem.canonicalizeCandidates([className], {
        rem: rootFontSize,
        collapse: false,
      });
    cache.set(className, canonicalClassName);

    return canonicalClassName;
  };
};

const main = async (): Promise<void> => {
  const isCheck = process.argv.includes('--check');
  const tailwind = await loadTailwind();
  const sourceFiles = listFiles(sourceGlobs);
  const changedFiles: string[] = [];

  for (const project of [...workspaceProjects, ...getExampleProjects()]) {
    const canonicalize = await createCanonicalizer(tailwind, project);

    for (const filePath of sourceFiles) {
      if (!filePath.startsWith(`${project.directory}/`)) continue;

      const absolutePath = join(rootDirectory, filePath);
      const source = readFileSync(absolutePath, 'utf8');
      const output = rewriteClasses(filePath, source, canonicalize);

      if (output === source) continue;

      changedFiles.push(filePath);
      if (!isCheck) writeFileSync(absolutePath, output);
    }
  }

  for (const filePath of changedFiles) console.log(filePath);

  if (isCheck && changedFiles.length > 0) {
    console.error(
      `${changedFiles.length} file(s) use non-canonical Tailwind classes. Run \`bun run fix:tailwind\`.`
    );
    process.exitCode = 1;
    return;
  }

  console.log(
    changedFiles.length > 0
      ? `${changedFiles.length} file(s) fixed. Run \`bun fmt\` to sort the classes.`
      : 'All Tailwind classes are canonical.'
  );
};

if (import.meta.main) await main();
