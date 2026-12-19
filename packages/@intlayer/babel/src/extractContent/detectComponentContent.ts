import { extname } from 'node:path';
import type { FoundText, SourceSpan } from '@intlayer/config/extract';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ExtractableContent } from './detectExtractableContent';
import { findComponentTexts } from './extractContent';
import type { PackageName } from './utils';

/** Where an `intlayer-ignore-next-line` comment skips a text, and its syntax. */
type IgnorePlacement = Pick<
  ExtractableContent,
  'ignoreOffset' | 'ignoreCommentStyle'
>;

/** A part of a component file and the comment syntax it takes. */
type SourceRegion = SourceSpan & { style: 'js' | 'markup' | 'pug' };

/** Top-level `<script>`, `<style>` and `<template>` openings and content. */
const BLOCK_REGEX = /<(script|style|template)\b([^>]*)>([\s\S]*?)<\/\1\s*>/g;

/** Inline `template:` of an Angular decorator, up to its closing backtick. */
const INLINE_TEMPLATE_REGEX = /\btemplate\s*:\s*`([^`]*)`/g;

/**
 * Regions of a component file and the comments they take: script blocks
 * `//`, a `<template lang="pug">` `//-`, markup `<!-- -->`. An Angular class
 * file is script except for its inline templates.
 */
const getSourceRegions = (code: string, filePath: string): SourceRegion[] => {
  const extension = extname(filePath);

  if (extension === '.html') return [];

  if (extension === '.vue' || extension === '.svelte') {
    return [...code.matchAll(BLOCK_REGEX)].flatMap((match): SourceRegion[] => {
      const [whole, tagName, attributes = '', content = ''] = match;
      const start = match.index + whole.indexOf('>') + 1;
      const end = start + content.length;

      if (tagName === 'style') return [];
      if (tagName === 'script') return [{ start, end, style: 'js' }];

      // Only the start counts: a nested `<template>` may close it early
      return [
        {
          start,
          end,
          style: /\blang\s*=\s*["']pug["']/.test(attributes) ? 'pug' : 'markup',
        },
      ];
    });
  }

  // Angular class file: script around its inline templates
  const regions: SourceRegion[] = [];
  let cursor = 0;

  for (const match of code.matchAll(INLINE_TEMPLATE_REGEX)) {
    const start = match.index + match[0].indexOf('`') + 1;

    regions.push({ start: cursor, end: start, style: 'js' });
    regions.push({
      start,
      end: start + (match[1]?.length ?? 0),
      style: 'markup',
    });
    cursor = start + (match[1]?.length ?? 0);
  }

  regions.push({ start: cursor, end: code.length, style: 'js' });

  return regions;
};

/** Zero-based line of an offset. */
const getLineIndex = (code: string, offset: number): number => {
  let lineIndex = 0;

  for (let index = 0; index < offset; index++) {
    if (code[index] === '\n') lineIndex++;
  }

  return lineIndex;
};

/**
 * Opening of the tag or the `{…}` expression holding an offset of markup,
 * read from `regionStart`: a comment cannot be written inside either.
 */
const getEnclosingOpening = (
  code: string,
  regionStart: number,
  offset: number
): { kind: 'tag' | 'expression'; start: number } | undefined => {
  let opening: { kind: 'tag' | 'expression'; start: number } | undefined;
  let quote: string | undefined;
  let braceDepth = 0;
  let index = regionStart;

  while (index < offset) {
    const character = code[index] ?? '';

    if (quote) {
      if (character === quote && code[index - 1] !== '\\') quote = undefined;
    } else if (!opening && code.startsWith('<!--', index)) {
      const commentEnd = code.indexOf('-->', index + 4);

      index = commentEnd === -1 ? offset : commentEnd + 3;
      continue;
    } else if (
      !opening &&
      character === '<' &&
      /[A-Za-z/]/.test(code[index + 1] ?? '')
    ) {
      opening = { kind: 'tag', start: index };
    } else if (character === '{') {
      if (!opening) opening = { kind: 'expression', start: index };
      braceDepth++;
    } else if (character === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      if (opening?.kind === 'expression' && braceDepth === 0)
        opening = undefined;
    } else if (
      opening &&
      (character === '"' || character === "'" || character === '`')
    ) {
      quote = character;
    } else if (
      opening?.kind === 'tag' &&
      character === '>' &&
      braceDepth === 0
    ) {
      opening = undefined;
    }

    index++;
  }

  return opening;
};

/**
 * Where a comment directive skips the text starting at `start`, and in which
 * syntax: above its own line, unless that line starts inside a tag (the
 * comment then goes above the tag, skipping the element) or inside an
 * expression (a block comment, valid in it).
 */
const getIgnorePlacement = (
  code: string,
  filePath: string,
  regions: SourceRegion[],
  start: number
): IgnorePlacement => {
  const region = regions.findLast((candidate) => start >= candidate.start);

  if (region?.style === 'js' && start <= region.end)
    return { ignoreOffset: start, ignoreCommentStyle: 'js' };

  if (region?.style === 'pug')
    return { ignoreOffset: start, ignoreCommentStyle: 'pug' };

  // Markup is read from its region, or from the end of the last script block
  const opening = getEnclosingOpening(
    code,
    region?.style === 'js' ? region.end : (region?.start ?? 0),
    start
  );
  const isOnOpeningLine =
    !opening || getLineIndex(code, opening.start) === getLineIndex(code, start);

  if (!opening || isOnOpeningLine)
    return { ignoreOffset: start, ignoreCommentStyle: 'html' };

  // Angular expressions take no comment: the element above is skipped
  return opening.kind === 'tag' || /\.(html|ts|mts)$/.test(filePath)
    ? { ignoreOffset: opening.start, ignoreCommentStyle: 'html' }
    : { ignoreOffset: start, ignoreCommentStyle: 'block' };
};

/**
 * Every text of a Vue, Svelte or Angular file the extractor would move to a
 * dictionary, with where an `intlayer-ignore-next-line` comment skips it.
 * Returns `[]` for a file that does not parse or whose compiler is missing.
 */
export const detectComponentContent = async (
  fileCode: string,
  filePath: string,
  packageName: PackageName,
  configuration: IntlayerConfig,
  unmergedDictionaries?: Record<string, unknown>
): Promise<ExtractableContent[]> => {
  const texts: FoundText[] = await findComponentTexts(filePath, packageName, {
    code: fileCode,
    configuration,
    unmergedDictionaries,
  });
  const regions = getSourceRegions(fileCode, filePath);

  return texts.map((text) => ({
    ...text,
    ...getIgnorePlacement(fileCode, filePath, regions, text.start),
  }));
};
