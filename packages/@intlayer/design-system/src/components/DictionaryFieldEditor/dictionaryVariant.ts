import type { TagColor } from '@components/Tag';
import type {
  Dictionary,
  DictionaryVariantValue,
} from '@intlayer/types/dictionary';

/** A dictionary variant: one value, or several (variant group). */
export type DictionaryVariant =
  | DictionaryVariantValue
  | DictionaryVariantValue[];

/**
 * Renders a variant as editable text: named variants as-is, structured
 * (object) and grouped (array) variants as JSON.
 */
export const formatDictionaryVariant = (
  variant: DictionaryVariant | undefined
): string => {
  if (variant === undefined) return '';

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};

/**
 * Parses the text edited in the CMS back to a variant: a value starting with
 * `{` or `[` is parsed as JSON, anything else is a named variant.
 */
export const parseDictionaryVariant = (
  raw: string
): { variant: DictionaryVariant; error: boolean } => {
  const trimmed = raw.trim();

  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
    return { variant: raw, error: false };
  }

  try {
    return { variant: JSON.parse(trimmed) as DictionaryVariant, error: false };
  } catch {
    return { variant: raw, error: true };
  }
};

/** Colors of the variant tags: none of them reads as a status. */
const VARIANT_TAG_COLORS = [
  'blue',
  'teal',
  'purple',
  'pink',
] as const satisfies TagColor[];

type VariantTagColor = (typeof VARIANT_TAG_COLORS)[number];

export type DictionaryVariantTag = {
  label: string;
  color: VariantTagColor;
};

/** Same text, same color, on every page and every visit. */
const getVariantTagColor = (text: string): VariantTagColor => {
  let hash = 0;

  for (const character of text) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
  }

  return (
    VARIANT_TAG_COLORS[hash % VARIANT_TAG_COLORS.length] ??
    VARIANT_TAG_COLORS[0]
  );
};

/**
 * Splits a dictionary `variant` field into tags: a named variant gives one
 * tag, a structured variant gives one `key: value` tag per field.
 *
 * The color comes from the field (`category`), or from the name of a named
 * variant. Groups of one variant get different colors while some are left.
 */
export const getDictionaryVariantTags = (
  variant: Dictionary['variant']
): DictionaryVariantTag[] => {
  if (variant === undefined) return [];

  const variantValues = Array.isArray(variant) ? variant : [variant];

  const groupByLabel = new Map(
    variantValues.flatMap((variantValue): [label: string, group: string][] =>
      typeof variantValue === 'string'
        ? [[variantValue, variantValue]]
        : Object.entries(variantValue)
            .sort(([firstKey], [secondKey]) =>
              firstKey.localeCompare(secondKey)
            )
            .map(([entryKey, entryValue]) => [
              `${entryKey}: ${entryValue}`,
              entryKey,
            ])
    )
  );

  const colorByGroup = new Map<string, VariantTagColor>();

  return [...groupByLabel].map(([label, group]) => {
    const usedColors = new Set(colorByGroup.values());
    const freeColors = VARIANT_TAG_COLORS.filter(
      (color) => !usedColors.has(color)
    );
    const preferredColor = getVariantTagColor(group);
    const color =
      colorByGroup.get(group) ??
      (usedColors.has(preferredColor) ? freeColors[0] : undefined) ??
      preferredColor;

    colorByGroup.set(group, color);

    return { label, color };
  });
};

/** Labels of the tags of a dictionary `variant` field. */
export const getDictionaryVariantTagLabels = (
  variant: Dictionary['variant']
): string[] => getDictionaryVariantTags(variant).map(({ label }) => label);
