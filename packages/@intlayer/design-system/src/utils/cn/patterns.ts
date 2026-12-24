import type { ClassPatternName } from './types';

const ARBITRARY_VALUE = /^\[(?:(\w[\w-]*):)?(.+)\]$/;
const ARBITRARY_VARIABLE = /^\((?:(\w[\w-]*):)?(.+)\)$/;
const FRACTION = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/;
const SIZE = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/;
const LENGTH =
  /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/;
const COLOR_FUNCTION = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/;
const SHADOW =
  /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/;
const IMAGE =
  /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/;

type Test = (value: string) => boolean;

const isNumber: Test = (value) => value !== '' && !Number.isNaN(Number(value));
const isLength: Test = (value) =>
  LENGTH.test(value) && !COLOR_FUNCTION.test(value);

/**
 * Matches `[value]` or `(value)`. With a label (`[length:value]`) the label
 * decides, without it `testValue` does.
 */
const createArbitraryTest =
  (syntax: RegExp, labels?: string[], testValue?: Test): Test =>
  (value) => {
    const match = syntax.exec(value);

    if (!match) return false;
    if (!labels) return true;

    return match[1]
      ? labels.includes(match[1])
      : (testValue?.(match[2]!) ?? false);
  };

const either =
  (first: Test, second: Test): Test =>
  (value) =>
    first(value) || second(value);

const always: Test = () => true;
const isArbitraryValue = createArbitraryTest(ARBITRARY_VALUE);
const isArbitraryVariable = createArbitraryTest(ARBITRARY_VARIABLE);
const isArbitrary = either(isArbitraryValue, isArbitraryVariable);
const isArbitraryLength = createArbitraryTest(
  ARBITRARY_VALUE,
  ['length'],
  isLength
);

/** Test of a labelled value, whichever of the two arbitrary syntaxes. */
const createLabelTest = (
  labels: string[],
  testValue?: Test,
  testVariable?: Test
): Test =>
  either(
    createArbitraryTest(ARBITRARY_VALUE, labels, testValue),
    createArbitraryTest(ARBITRARY_VARIABLE, labels, testVariable)
  );

/** Runtime side of the `<name>` values of the class table. */
export const PATTERN_TESTS: Record<ClassPatternName, Test> = {
  '<any>': always,
  '<name>': (value) => !isArbitrary(value),
  '<number>': isNumber,
  '<integer>': (value) => value !== '' && Number.isInteger(Number(value)),
  '<percent>': (value) => value.endsWith('%') && isNumber(value.slice(0, -1)),
  '<fraction>': (value) => FRACTION.test(value),
  '<size>': (value) => SIZE.test(value),
  '<arbitrary>': isArbitrary,
  '<[any]>': isArbitraryValue,
  '<(any)>': isArbitraryVariable,
  '<[length]>': isArbitraryLength,
  '<[number]>': createArbitraryTest(ARBITRARY_VALUE, ['number'], isNumber),
  '<length>': createLabelTest(['length'], isLength),
  '<position>': createLabelTest(['position', 'percentage']),
  '<bg-size>': createLabelTest(['length', 'size', 'bg-size']),
  '<image>': createLabelTest(['image', 'url'], (value) => IMAGE.test(value)),
  '<shadow>': createLabelTest(
    ['shadow'],
    (value) => SHADOW.test(value),
    always
  ),
  '<weight>': createLabelTest(['number', 'weight'], always, always),
  '<family>': createLabelTest(['family-name']),
};
