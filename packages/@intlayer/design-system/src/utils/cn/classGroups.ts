import {
  ORDERED_MODIFIERS,
  OVERRIDDEN_GROUPS,
  PREFIXED_CLASSES,
  STANDALONE_CLASSES,
} from './classTable';
import { PATTERN_TESTS } from './patterns';
import type { ClassPatternName } from './types';

type GroupPattern = readonly [group: string, test: (value: string) => boolean];

type ClassIndex = {
  /** Group of the classes known by their full name. */
  exact: Map<string, string>;
  /** Patterns accepted after a prefix, by priority. */
  patterns: Map<string, GroupPattern[]>;
};

const CONTAINER_NAME = /^@container(-size|-normal)?\/./;
const FIRST_BRACKET = /[[(]/;

const isPatternName = (value: string): value is ClassPatternName =>
  value.length > 1 && value.startsWith('<');

const createClassIndex = (): ClassIndex => {
  const exact = new Map<string, string>();
  const patterns = new Map<string, GroupPattern[]>();

  for (const [group, ...classNames] of STANDALONE_CLASSES) {
    for (const className of classNames) exact.set(className, group);
  }

  for (const [prefix, rows] of Object.entries<
    readonly (readonly [string, ...string[]])[]
  >(PREFIXED_CLASSES)) {
    const prefixPatterns: GroupPattern[] = [];

    for (const [groupName, ...values] of rows) {
      const group =
        groupName === '' || groupName.startsWith('-')
          ? prefix + groupName
          : groupName;

      for (const value of values) {
        if (isPatternName(value))
          prefixPatterns.push([group, PATTERN_TESTS[value]]);
        else exact.set(value ? `${prefix}-${value}` : prefix, group);
      }
    }

    if (prefixPatterns.length > 0) patterns.set(prefix, prefixPatterns);
  }

  return { exact, patterns };
};

/** Built on the first merge, so importing `cn` costs nothing. */
let classIndex: ClassIndex | undefined;

/**
 * Group of a class without its modifiers, `undefined` when it is not a
 * Tailwind class. The longest known prefix wins.
 */
export const getClassGroup = (className: string): string | undefined => {
  if (className.startsWith('[') && className.endsWith(']')) {
    const propertyEnd = className.indexOf(':');

    return propertyEnd > 1 ? className.slice(0, propertyEnd) : undefined;
  }

  classIndex ??= createClassIndex();

  const name = className.startsWith('-') ? className.slice(1) : className;
  const exactGroup = classIndex.exact.get(name);

  if (exactGroup) return exactGroup;

  const bracketStart = name.search(FIRST_BRACKET);
  let dash = name.lastIndexOf(
    '-',
    bracketStart === -1 ? name.length : bracketStart
  );

  while (dash > 0) {
    const patterns = classIndex.patterns.get(name.slice(0, dash));

    if (patterns) {
      const value = name.slice(dash + 1);
      const match = patterns.find(([, test]) => test(value));

      if (match) return match[0];
    }

    dash = name.lastIndexOf('-', dash - 1);
  }

  return CONTAINER_NAME.test(name) ? '@container-name' : undefined;
};

/** Groups a class of this group replaces, besides its own. */
export const getOverriddenGroups = (group: string): readonly string[] =>
  (OVERRIDDEN_GROUPS as Record<string, readonly string[]>)[group] ?? [];

const orderedModifiers = new Set<string>(ORDERED_MODIFIERS);

/**
 * Canonical form of the modifiers: `hover:focus:` and `focus:hover:` are the
 * same, except around the modifiers whose position matters.
 */
export const sortModifiers = (modifiers: readonly string[]): string => {
  const sorted: string[] = [];
  let segment: string[] = [];

  for (const modifier of modifiers) {
    if (modifier.startsWith('[') || orderedModifiers.has(modifier)) {
      sorted.push(...segment.sort(), modifier);
      segment = [];
    } else {
      segment.push(modifier);
    }
  }

  return [...sorted, ...segment.sort()].join(':');
};

/** Splits `hover:focus:bg-card/50!` on its top-level separators. */
const parseClassName = (className: string) => {
  const modifiers: string[] = [];
  let depth = 0;
  let baseStart = 0;
  let slash = -1;

  for (let index = 0; index < className.length; index += 1) {
    const character = className[index];

    if (character === '[' || character === '(') depth += 1;
    else if (character === ']' || character === ')') depth -= 1;
    else if (depth === 0 && character === ':') {
      modifiers.push(className.slice(baseStart, index));
      baseStart = index + 1;
    } else if (depth === 0 && character === '/') slash = index;
  }

  let baseClassName = className.slice(baseStart);
  let postfixStart = slash - baseStart;
  let isImportant = true;

  if (baseClassName.endsWith('!')) {
    baseClassName = baseClassName.slice(0, -1);
  } else if (baseClassName.startsWith('!')) {
    baseClassName = baseClassName.slice(1);
    postfixStart -= 1;
  } else {
    isImportant = false;
  }

  return { modifiers, isImportant, baseClassName, postfixStart };
};

/**
 * What a class sets and under which modifiers. Two classes with the same
 * modifier and group replace each other. `undefined` for unknown classes.
 */
export const describeClassName = (
  className: string
): { modifier: string; group: string } | undefined => {
  const { modifiers, isImportant, baseClassName, postfixStart } =
    parseClassName(className);

  // `text-sm/6` is a `text-sm`, but `@container/sidebar` names a container
  let group =
    postfixStart > 0
      ? getClassGroup(baseClassName.slice(0, postfixStart))
      : undefined;

  if (!group || group === '@container')
    group = getClassGroup(baseClassName) ?? group;

  if (!group) return undefined;

  const modifier =
    modifiers.length > 1 ? sortModifiers(modifiers) : (modifiers[0] ?? '');

  return { modifier: isImportant ? `${modifier}!` : modifier, group };
};
