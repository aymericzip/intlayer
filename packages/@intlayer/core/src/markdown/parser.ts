import {
  RuleType,
  SCOPE_BLOCK,
  SCOPE_INLINE_WITH_LINKS,
  SCOPE_INLINE_WITHOUT_LINKS,
} from './constants';
import { limits, MAX_NESTING_DEPTH } from './limits';
import { skipBlankLines } from './scanners';
import type { NestedParser, ParserResult, ParseState, Rule } from './types';
import { hasContent, normalizeWhitespace } from './utils';

/** Slot of the candidates shared by every non-ASCII character. */
const NON_ASCII = 128;

/**
 * A state holding every field from the start: added one by one while parsing,
 * they would change the shape of the object and slow down each access.
 */
export const createState = (inline: boolean | undefined): ParseState => ({
  inline,
  simple: undefined,
  list: undefined,
  inTable: undefined,
  inHTML: undefined,
  inAnchor: undefined,
  prevCaptureIndent: undefined,
  prevCaptureHasBlankLine: undefined,
  key: undefined,
});

/**
 * Advance the incremental lookbehind carried on the parse state.
 *
 * Rules only ever ask two questions about the source already consumed: how far
 * the current line is indented (`prevCaptureIndent`) and whether a blank line
 * has been seen (`prevCaptureHasBlankLine`). Both are maintained in time
 * proportional to the capture rather than by concatenating — and later
 * rescanning — the whole document, which made parsing quadratic.
 */
const advanceLookbehind = (state: ParseState, capture: string): void => {
  const lastCode = capture.charCodeAt(capture.length - 1);

  // Without a newline, nothing but a space at the start of a line matters
  if (lastCode !== 10 && lastCode !== 32 && capture.indexOf('\n') === -1) {
    state.prevCaptureHasBlankLine ??= false;
    state.prevCaptureIndent = undefined;
    return;
  }

  if (state.prevCaptureHasBlankLine !== true) {
    state.prevCaptureHasBlankLine =
      capture.indexOf('\n\n') !== -1 ||
      (state.prevCaptureHasBlankLine !== undefined &&
        capture.charCodeAt(0) === 10 &&
        state.prevCaptureIndent === '');
  }

  if (lastCode === 10) {
    state.prevCaptureIndent = '';
    return;
  }

  const newlineIndex = capture.lastIndexOf('\n');
  const isMidLine =
    newlineIndex === -1 && state.prevCaptureIndent === undefined;

  for (let index = newlineIndex + 1; index < capture.length; index++) {
    if (isMidLine || capture.charCodeAt(index) !== 32) {
      state.prevCaptureIndent = undefined;
      return;
    }
  }

  state.prevCaptureIndent =
    newlineIndex === -1
      ? state.prevCaptureIndent + capture
      : capture.slice(newlineIndex + 1);
};

/**
 * Same as `advanceLookbehind` for a text, which neither holds a blank line nor
 * starts one.
 */
const advanceText = (state: ParseState, text: string): void => {
  state.prevCaptureHasBlankLine ??= false;
  state.prevCaptureIndent =
    text.charCodeAt(text.length - 1) === 10 ? '' : undefined;
};

/** What parsing needs of a rule. */
type RuleMatcher = {
  match: Extract<Rule<any>['_match'], (...parameters: any[]) => unknown>;
  parse: Rule<any>['_parse'];
};

/**
 * One shape for every rule, whichever fields it declares: the engine then reads
 * them from a fixed offset in the parsing loop.
 */
const toMatcher = ({ _match, _parse }: Rule<any>): RuleMatcher => ({
  match:
    typeof _match === 'function' ? _match : (source) => _match.exec(source),
  parse: _parse,
});

/**
 * Creates a parser from a list of rules, the first ones taking precedence.
 */
export const parserFor = (
  rules: Rule<any>[],
  readText: (source: string, isMidLine: boolean) => number
): ((source: string, state: ParseState) => ParserResult[]) => {
  /**
   * Rules worth trying for a scope and a first character, in order. Filled on
   * demand: a document starts its tokens with a handful of characters, and
   * preparing all of them was a large part of the first compilation.
   */
  const candidatesByStart = Array.from<RuleMatcher[] | undefined>({
    length: (NON_ASCII + 1) * 8,
  });

  const getCandidates = (scope: number, code: number): RuleMatcher[] => {
    const slot = Math.min(code, NON_ASCII) * 8 + scope;
    let candidates = candidatesByStart[slot];

    if (!candidates) {
      candidates = rules
        .filter(
          ({ _scope, _firstChars }) =>
            _scope & scope &&
            (!_firstChars ||
              (code < NON_ASCII &&
                _firstChars.includes(String.fromCharCode(code))))
        )
        .map(toMatcher);
      candidatesByStart[slot] = candidates;
    }

    return candidates;
  };

  const nestedParse: NestedParser = (source, state) => {
    if (state.prevCaptureHasBlankLine === undefined) {
      state.prevCaptureIndent = '';
    }

    const isBlock = !state.inline && !state.simple;

    const isMidLine = state.prevCaptureIndent === undefined;
    let textEnd = !isBlock && source ? readText(source, isMidLine) : 0;

    // Most sources are a text and nothing else
    if (textEnd && textEnd === source.length && source.charCodeAt(0) !== 32) {
      advanceText(state, source);

      return [{ type: RuleType.text, text: source } as ParserResult];
    }

    const result: ParserResult[] = [];

    if (!hasContent(source)) return result;

    if (limits.depth >= MAX_NESTING_DEPTH) {
      return [{ type: RuleType.text, text: source } as ParserResult];
    }

    limits.depth++;

    const scope = state.inline
      ? SCOPE_INLINE_WITH_LINKS
      : state.simple
        ? SCOPE_INLINE_WITHOUT_LINKS
        : SCOPE_BLOCK;

    let isMatched = true;

    while (source && isMatched) {
      // Text makes up most tokens, and no other rule starts with a letter
      if (textEnd) {
        const isWhole = textEnd === source.length;
        const text = isWhole ? source : source.slice(0, textEnd);
        const previousNode: any = result[result.length - 1];

        source = isWhole ? '' : source.slice(textEnd);
        advanceText(state, text);

        if (previousNode?.type === RuleType.text) previousNode.text += text;
        else result.push({ type: RuleType.text, text } as ParserResult);

        if (!source) break;
      }

      const code = source.charCodeAt(0);

      if (isBlock && code === 10) {
        const blankEnd = skipBlankLines(source);

        if (blankEnd === 1) {
          // Same as `advanceLookbehind` for a single newline
          state.prevCaptureHasBlankLine ||=
            state.prevCaptureHasBlankLine !== undefined &&
            state.prevCaptureIndent === '';
          state.prevCaptureIndent = '';
        } else {
          advanceLookbehind(state, source.slice(0, blankEnd));
        }

        source = blankEnd === source.length ? '' : source.slice(blankEnd);
        result.push({ type: RuleType.newlineCoalescer } as ParserResult);
        continue;
      }

      const candidates = getCandidates(scope, code);
      isMatched = false;

      for (let index = 0; index < candidates.length; index++) {
        const candidate = candidates[index]!;
        const capture = candidate.match(source, state);

        if (!capture?.[0]) continue;

        isMatched = true;
        source = source.slice(capture[0].length);

        const node: any = candidate.parse(capture, nestedParse, state);

        advanceLookbehind(state, capture[0]);

        if (node.type === RuleType.text) {
          const previousNode: any = result[result.length - 1];

          if (!node.text) break;
          if (previousNode?.type === RuleType.text) {
            previousNode.text += node.text;
            break;
          }
        }

        result.push(node);
        break;
      }

      textEnd =
        isBlock || !source
          ? 0
          : readText(source, state.prevCaptureIndent === undefined);
    }

    limits.depth--;

    return result;
  };

  return (source, state) => nestedParse(normalizeWhitespace(source), state);
};
