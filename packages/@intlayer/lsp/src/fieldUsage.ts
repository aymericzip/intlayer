import { unescapeFieldKey } from '@intlayer/types/nodeType';
import { extractScriptContent } from './extractScript';
import { collectJsonContentFields } from './findKeyInContentFile';
import {
  getPropertyKeyName,
  nodeEnd,
  nodeStart,
  type OxcNode,
  parseText,
  walkAst,
} from './oxcUtils';
import { isFallbackNamespaceLibrary } from './resolveDictionaryTarget';
import { collectCallerBindings, type MessageUsage } from './usageAnalyzer';

/** Usage marker: field usage cannot be tracked, every field may be read. */
export const ALL_FIELDS_USED = '__ALL__';

/**
 * Usage marker: the dictionary is read, but the analyzer lost track of its
 * fields (e.g. the result is cast or passed through untraced code).
 */
export const UNTRACKED_FIELDS = '__UNTRACKED__';

/** A span of text, by offsets. */
export type TextSpan = { start: number; end: number };

/** The fields of one dictionary a single source file reads. */
export type FileFieldUsage = {
  /** Dotted field keys read (parents included), or the usage markers. */
  keysUsed: Set<string>;
  /** Where each dotted field key is read. */
  keyLocations: Map<string, TextSpan[]>;
  /**
   * Reads with a runtime key (`errors[error.code]`) per parent dotted path,
   * `''` for the content root: any field below may be read there.
   */
  dynamicAccessLocations: Map<string, TextSpan[]>;
  /** The first usage of the dictionary in the file. */
  firstUsage: TextSpan;
};

/** Mark `dottedKey` and each of its parents as read. */
const addKeyWithParents = (keysUsed: Set<string>, dottedKey: string): void => {
  const segments = dottedKey.split('.');

  for (let index = 1; index <= segments.length; index++) {
    keysUsed.add(segments.slice(0, index).join('.'));
  }
};

const appendSpan = (
  spansByKey: Map<string, TextSpan[]>,
  key: string,
  span: TextSpan
): void => {
  spansByKey.set(key, [...(spansByKey.get(key) ?? []), span]);
};

/**
 * The fields of `targetKey` a file reads, from its analyzed usages.
 *
 * Besides dotted field keys, `keysUsed` may hold:
 * - `ALL_FIELDS_USED` when field usage cannot be fully tracked (the content
 *   variable escapes, or a translator function may be forwarded)
 * - `UNTRACKED_FIELDS` when the dictionary is read without any trackable
 *   binding (e.g. `getIntlayer('key') as Section`)
 *
 * @param scriptContent - Analyzable text (SFC templates blanked).
 * @param fallbackUsages - Usages re-targeted at `targetKey` because their key
 * is only declared there (i18next `fallbackNS`).
 * @returns `null` when the file does not read the dictionary.
 */
export const analyzeFileFieldUsages = (
  scriptContent: string,
  targetKey: string,
  messageUsages: MessageUsage[],
  fallbackUsages: MessageUsage[]
): FileFieldUsage | null => {
  const usages = [
    ...messageUsages.filter((usage) => usage.dictionaryKey === targetKey),
    ...fallbackUsages,
  ].sort((first, second) => first.start - second.start);

  if (usages.length === 0) return null;

  const keysUsed = new Set<string>();
  const keyLocations = new Map<string, TextSpan[]>();
  const dynamicAccessLocations = new Map<string, TextSpan[]>();
  let hasFieldUsage = false;

  for (const usage of usages) {
    if (usage.kind === 'namespace') continue;

    if (usage.dynamicAccess) {
      appendSpan(
        dynamicAccessLocations,
        usage.fieldPath.join('.'),
        usage.dynamicAccess
      );
      hasFieldUsage = true;

      // `content[key]`: every field may be read, but none is known to be
      if (usage.fieldPath.length === 0) continue;
    }

    if (usage.fieldPath.length === 0) {
      // Bare reference to the whole content object: the variable escapes,
      // any field may be read
      keysUsed.add(ALL_FIELDS_USED);
      continue;
    }

    hasFieldUsage = true;

    // Member chains anchor on the leaf property; other usages on their span
    const leafSpan = usage.fieldSpans?.at(-1);
    const span =
      usage.kind === 'member' && leafSpan
        ? { start: leafSpan.start, end: leafSpan.end }
        : { start: usage.start, end: usage.end };
    const dottedKey = usage.fieldPath.join('.');

    addKeyWithParents(keysUsed, dottedKey);
    appendSpan(keyLocations, dottedKey, span);
  }

  const fileBindings = collectCallerBindings(scriptContent);
  const bindings = fileBindings.filter(
    (binding) => binding.dictionaryKey === targetKey
  );

  // Translator functions (t) may be forwarded, called with dynamic keys or
  // used inside stripped template regions: stay conservative. The same holds
  // for an i18next translator whose keys fall back to this dictionary.
  const hasFallbackTranslator =
    fallbackUsages.length > 0 &&
    fileBindings.some(
      (binding) =>
        binding.bindingKind === 'translator' &&
        isFallbackNamespaceLibrary(binding.library)
    );

  if (
    hasFallbackTranslator ||
    bindings.some((binding) => binding.bindingKind === 'translator')
  ) {
    keysUsed.add(ALL_FIELDS_USED);
  }

  if (!hasFieldUsage && keysUsed.size === 0) {
    // Content binding without any tracked field usage: the usages are likely
    // in a stripped template region (Vue/Svelte), so no field is flagged.
    // Without any binding, the field reads cannot be traced.
    keysUsed.add(bindings.length > 0 ? ALL_FIELDS_USED : UNTRACKED_FIELDS);
  }

  const [firstUsage] = usages;

  return {
    keysUsed,
    keyLocations,
    dynamicAccessLocations,
    firstUsage: { start: firstUsage!.start, end: firstUsage!.end },
  };
};

/**
 * The fields a component reads through its raw strings (compiler output with
 * `saveComponents: false`), from the spans where each field's text appears.
 *
 * @returns `null` when no field text appears in the component.
 */
export const analyzeCompilerTextFieldUsages = (
  fieldSpans: (TextSpan & { dottedKey: string })[]
): FileFieldUsage | null => {
  if (fieldSpans.length === 0) return null;

  const keysUsed = new Set<string>();
  const keyLocations = new Map<string, TextSpan[]>();

  for (const { dottedKey, start, end } of fieldSpans) {
    addKeyWithParents(keysUsed, dottedKey);
    appendSpan(keyLocations, dottedKey, { start, end });
  }

  const firstSpan = [...fieldSpans].sort(
    (first, second) => first.start - second.start
  )[0]!;

  return {
    keysUsed,
    keyLocations,
    dynamicAccessLocations: new Map(),
    firstUsage: { start: firstSpan.start, end: firstSpan.end },
  };
};

/**
 * The closest parent of `dottedKey` read with a runtime key
 * (`errors[error.code]`), so `dottedKey` may be read there.
 *
 * @param dottedKey - Content field, e.g. `errors.noActiveTab`.
 * @param dynamicParentKeys - Dotted paths read with a runtime key, `''` for
 * the content root.
 * @returns The closest such parent, or `null` when none covers the field.
 */
export const findDynamicAccessParent = (
  dottedKey: string,
  dynamicParentKeys: Iterable<string>
): string | null => {
  let closestParentKey: string | null = null;

  for (const parentKey of dynamicParentKeys) {
    const isParent = parentKey === '' || dottedKey.startsWith(`${parentKey}.`);

    if (
      isParent &&
      (closestParentKey === null || parentKey.length > closestParentKey.length)
    ) {
      closestParentKey = parentKey;
    }
  }

  return closestParentKey;
};

/** A field declared in a content file, with the span of its key. */
export type ContentFieldSpan = TextSpan & { dottedKey: string };

const JSON_EXTENSIONS = new Set(['.json', '.jsonc', '.json5']);

const isObjectProperty = (node: OxcNode): boolean =>
  node['type'] === 'Property' || node['type'] === 'ObjectProperty';

const getObjectProperties = (objectNode: OxcNode): OxcNode[] =>
  ((objectNode['properties'] as OxcNode[] | undefined) ?? []).filter(
    isObjectProperty
  );

/**
 * Every field declared in a `content` object literal, nested ones as dotted
 * keys. `t({ … })` translation maps are leaves, not nested fields.
 */
const collectObjectFields = (
  objectNode: OxcNode,
  parentKey = ''
): ContentFieldSpan[] =>
  getObjectProperties(objectNode).flatMap((property) => {
    const keyNode = property['key'] as OxcNode;
    const propertyName = getPropertyKeyName(keyNode);

    // Computed and numeric keys: the name read by the sources is unknown
    if (!propertyName || property['computed']) return [];

    // Fields are named as read: `$$price` is the field `$price`
    const name = unescapeFieldKey(propertyName);
    const dottedKey = parentKey ? `${parentKey}.${name}` : name;
    const value = property['value'] as OxcNode | undefined;
    const field = {
      dottedKey,
      start: nodeStart(keyNode),
      end: nodeEnd(keyNode),
    };

    return value?.['type'] === 'ObjectExpression'
      ? [field, ...collectObjectFields(value, dottedKey)]
      : [field];
  });

/** The `content` object literal of the dictionary declared in `program`. */
const findContentObject = (program: OxcNode): OxcNode | null => {
  let contentObject: OxcNode | null = null;

  walkAst(program, (node) => {
    // Prune everything once found
    if (contentObject) return true;

    if (node['type'] !== 'ObjectExpression') return false;

    const properties = getObjectProperties(node);
    const findProperty = (name: string) =>
      properties.find(
        (property) =>
          getPropertyKeyName(property['key'] as OxcNode | undefined) === name
      );
    const contentValue = findProperty('content')?.['value'] as
      | OxcNode
      | undefined;

    if (findProperty('key') && contentValue?.['type'] === 'ObjectExpression') {
      contentObject = contentValue;
    }

    return false;
  });

  return contentObject;
};

/**
 * Content fields of a content declaration file (a JS/TS object literal or a
 * JSON file), with the span of each key.
 */
export const collectContentFieldSpans = (
  text: string,
  extension: string
): ContentFieldSpan[] => {
  if (JSON_EXTENSIONS.has(extension)) return collectJsonContentFields(text);

  const program = parseText(extractScriptContent(text, extension));
  const contentObject = program ? findContentObject(program) : null;

  return contentObject ? collectObjectFields(contentObject) : [];
};

/** Why a declared field is not known to be read. */
export type UnreadFieldReason =
  /** No source file reads it. */
  | { kind: 'unused' }
  /** A parent is read with a runtime key (`''` for the content root). */
  | { kind: 'dynamic'; parentKey: string }
  /** The dictionary is read where its fields cannot be traced. */
  | { kind: 'untracked' };

/**
 * The declared fields no usage is known to read, with the reason. Empty when
 * a usage may read every field.
 */
export const findUnreadContentFields = (
  fields: ContentFieldSpan[],
  usages: {
    keysUsed: Set<string>;
    /** Only the keys (parent paths read with a runtime key) are read. */
    dynamicAccessLocations: Map<string, unknown>;
  }[]
): { field: ContentFieldSpan; reason: UnreadFieldReason }[] => {
  const usedKeys = new Set(usages.flatMap((usage) => [...usage.keysUsed]));

  if (usedKeys.has(ALL_FIELDS_USED)) return [];

  const hasUntrackedUsage = usedKeys.has(UNTRACKED_FIELDS);
  const dynamicParentKeys = new Set(
    usages.flatMap((usage) => [...usage.dynamicAccessLocations.keys()])
  );

  return fields
    .filter((field) => !usedKeys.has(field.dottedKey))
    .map((field) => {
      const parentKey = findDynamicAccessParent(
        field.dottedKey,
        dynamicParentKeys
      );

      if (parentKey !== null) {
        return { field, reason: { kind: 'dynamic', parentKey } as const };
      }

      return {
        field,
        reason: hasUntrackedUsage
          ? ({ kind: 'untracked' } as const)
          : ({ kind: 'unused' } as const),
      };
    });
};
