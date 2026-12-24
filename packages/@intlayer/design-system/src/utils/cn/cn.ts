import { describeClassName, getOverriddenGroups } from './classGroups';
import { resolveClassValue } from './resolveClassValue';
import type { ClassValue, MergedClassName } from './types';

/** What a class sets under given modifiers. One object per pair. */
type Declaration = {
  /** Merge in which a later class already set it. */
  mergeId: number;
  overridden: Declaration[];
};

type ClassToken = {
  className: string;
  /** `null` for the classes unknown to Tailwind: always kept. */
  declaration: Declaration | null;
};

/** Classes of one argument. */
type ParsedClassList = {
  /** The argument with single spaces. */
  text: string;
  tokens: ClassToken[];
};

/** Arguments already seen and their result. */
type CachedCall = {
  values: readonly ClassValue[];
  result: string;
  /** Call that followed this one the last time. */
  next: CachedCall | undefined;
};

/** Bounds of the caches, against classes generated at runtime. */
const MAX_CACHED_CALLS = 8192;
const MAX_CACHED_TOKENS = 16384;
/** Calls compared one by one for a last argument. */
const MAX_CALLS_PER_ARGUMENT = 64;

const WHITESPACE = /\s+/;

const FIRST_CALL: CachedCall = { values: [], result: '', next: undefined };

const declarations = new Map<string, Declaration>();
const tokens = new Map<string, ClassToken>();
const classLists = new Map<string, ParsedClassList>();
/** Calls by last argument given, the most specific one. */
const calls = new Map<ClassValue, CachedCall[]>();
let lastCall: CachedCall = { ...FIRST_CALL };
let cachedCallCount = 0;
let currentMergeId = 0;

/**
 * Tokens point to declarations, so the caches only live together. Merge ids
 * keep growing.
 */
const clearCaches = (): void => {
  declarations.clear();
  tokens.clear();
  classLists.clear();
  calls.clear();
  lastCall = { ...FIRST_CALL };
  cachedCallCount = 0;
};

const getDeclaration = (modifier: string, group: string): Declaration => {
  const key = `${modifier} ${group}`;
  let declaration = declarations.get(key);

  if (!declaration) {
    declaration = { mergeId: 0, overridden: [] };
    // Stored first: some groups override each other
    declarations.set(key, declaration);
    declaration.overridden = getOverriddenGroups(group).map((overriddenGroup) =>
      getDeclaration(modifier, overriddenGroup)
    );
  }

  return declaration;
};

const getToken = (className: string): ClassToken => {
  let token = tokens.get(className);

  if (!token) {
    const description = describeClassName(className);

    token = {
      className,
      declaration: description
        ? getDeclaration(description.modifier, description.group)
        : null,
    };
    tokens.set(className, token);
  }

  return token;
};

const parseClassList = (classList: string): ParsedClassList => {
  let parsed = classLists.get(classList);

  if (!parsed) {
    const classNames = classList.trim().split(WHITESPACE);

    parsed = {
      text: classNames.join(' '),
      tokens: classNames[0] ? classNames.map(getToken) : [],
    };
    classLists.set(classList, parsed);
  }

  return parsed;
};

/** Merges from the last class to the first: the last one to set wins. */
const mergeClassLists = (values: readonly ClassValue[]): string => {
  currentMergeId += 1;

  let result = '';

  for (let index = values.length - 1; index >= 0; index -= 1) {
    const value = values[index];

    if (!value || value === true) continue;

    const parsed = parseClassList(String(value));
    let keptCount = 0;
    let keptText = '';

    for (
      let position = parsed.tokens.length - 1;
      position >= 0;
      position -= 1
    ) {
      const { className, declaration } = parsed.tokens[position]!;

      if (declaration) {
        if (declaration.mergeId === currentMergeId) continue;

        declaration.mergeId = currentMergeId;

        for (const overridden of declaration.overridden)
          overridden.mergeId = currentMergeId;
      }

      keptCount += 1;
      keptText = keptText ? `${className} ${keptText}` : className;
    }

    if (keptCount === 0) continue;
    if (keptCount === parsed.tokens.length) keptText = parsed.text;

    result = result ? `${keptText} ${result}` : keptText;
  }

  return result;
};

const isSameCall = (
  call: CachedCall,
  values: readonly ClassValue[]
): boolean => {
  if (call.values.length !== values.length) return false;

  for (let index = 0; index < values.length; index += 1) {
    if (call.values[index] !== values[index]) return false;
  }

  return true;
};

const isPrimitive = (value: ClassValue): boolean =>
  typeof value !== 'object' || value === null;

const getLastArgument = (values: readonly ClassValue[]): ClassValue => {
  let index = values.length - 1;

  while (index > 0 && !values[index]) index -= 1;

  return values[index];
};

const createCachedCall = (values: readonly ClassValue[]): CachedCall => {
  if (cachedCallCount > MAX_CACHED_CALLS || tokens.size > MAX_CACHED_TOKENS)
    clearCaches();

  const call: CachedCall = {
    values,
    result: mergeClassLists(values),
    next: undefined,
  };
  const lastArgument = getLastArgument(values);
  const candidates = calls.get(lastArgument);

  if (candidates && candidates.length < MAX_CALLS_PER_ARGUMENT)
    candidates.push(call);
  else calls.set(lastArgument, [call]);

  cachedCallCount += 1;

  return call;
};

/** Result of a call that did not follow the usual one. */
const resolveCall = (values: readonly ClassValue[]): string => {
  const candidates = calls.get(getLastArgument(values));
  let call: CachedCall | undefined;

  if (candidates) {
    for (let index = 0; index < candidates.length && !call; index += 1) {
      if (isSameCall(candidates[index]!, values)) call = candidates[index];
    }
  }

  if (!call) {
    // Arrays and objects may change between two calls: only their text is cached
    if (!values.every(isPrimitive)) {
      return resolveCall(
        values.map((value) =>
          isPrimitive(value) ? value : resolveClassValue(value)
        )
      );
    }

    call = createCachedCall(values);
  }

  lastCall.next = call;
  lastCall = call;

  return call.result;
};

/**
 * Joins class names, the last Tailwind class to set something wins.
 *
 * With literal arguments, the type of the result is the exact class list.
 *
 * Renders call `cn` in the same order each time. The call expected after the
 * previous one is thus compared first, without hashing anything.
 *
 * @example
 * cn('px-2 text-sm', isActive && 'bg-card', className);
 * cn('p-2 text-sm', 'p-4'); // 'text-sm p-4'
 */
export const cn = <const Values extends readonly ClassValue[]>(
  ...values: Values
): MergedClassName<Values> => {
  const expectedCall = lastCall.next;

  if (expectedCall && isSameCall(expectedCall, values)) {
    lastCall = expectedCall;

    return expectedCall.result as MergedClassName<Values>;
  }

  return resolveCall(values) as MergedClassName<Values>;
};
