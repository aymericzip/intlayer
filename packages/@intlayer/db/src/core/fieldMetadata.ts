/** Key under which Intlayer metadata is stored in `.meta()` and JSON Schema. */
export const INTLAYER_METADATA_KEY = 'intlayer';

/** What happens to a referencing record when its target is deleted. */
export type OnDeleteAction = 'restrict' | 'cascade' | 'unlink';

/** Editor used in the CMS and hint given to the AI for a translatable field. */
export type TranslatableFormat = 'text' | 'markdown' | 'html';

/** Options of `translatable()`. */
export type TranslatableOptions = {
  /** Editor and AI instruction. Default: `'text'`. */
  format?: TranslatableFormat;
  /** `false` keeps one value per locale, typed by hand only. Default: `true`. */
  autoFill?: boolean;
};

/** Options of `id()`. */
export type ReferenceOptions = {
  /** Effect of deleting the referenced record. Default: `'restrict'`. */
  onDelete?: OnDeleteAction;
};

/** Metadata of a multilingual field. */
export type TranslatableMetadata = {
  translatable: true;
  format?: TranslatableFormat;
  autoFill?: boolean;
};

/** Metadata of a reference to another table. */
export type ReferenceMetadata = {
  ref: string;
  onDelete: OnDeleteAction;
};

/** Metadata attached to a field by `translatable()` or `id()`. */
export type IntlayerFieldMetadata = TranslatableMetadata | ReferenceMetadata;

/**
 * Narrows unknown metadata to {@link IntlayerFieldMetadata}.
 *
 * @param value - Content of the `intlayer` metadata key.
 */
export const isIntlayerFieldMetadata = (
  value: unknown
): value is IntlayerFieldMetadata => {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as Record<string, unknown>;

  return candidate.translatable === true || typeof candidate.ref === 'string';
};

/** Narrows field metadata to the translatable variant. */
export const isTranslatableMetadata = (
  metadata: IntlayerFieldMetadata | undefined
): metadata is TranslatableMetadata =>
  (metadata as TranslatableMetadata | undefined)?.translatable === true;

/** Narrows field metadata to the reference variant. */
export const isReferenceMetadata = (
  metadata: IntlayerFieldMetadata | undefined
): metadata is ReferenceMetadata =>
  typeof (metadata as ReferenceMetadata | undefined)?.ref === 'string';

/** Minimal surface of a zod schema needed to read its metadata. */
type MetadataCarrier = { meta?: () => Record<string, unknown> | undefined };

/**
 * Reads the Intlayer metadata of a zod schema.
 *
 * Goes through the schema's own `.meta()` method, which reads the registry of
 * the zod copy that created it: the metadata survives even when the project
 * and `@intlayer/db` load two copies of zod.
 *
 * @param schema - Any zod schema.
 * @returns The metadata, or `undefined` when the field is plain.
 */
export const getIntlayerFieldMetadata = (
  schema: unknown
): IntlayerFieldMetadata | undefined => {
  const meta = (schema as MetadataCarrier | undefined)?.meta;

  if (typeof meta !== 'function') return undefined;

  const metadata = meta.call(schema)?.[INTLAYER_METADATA_KEY];

  return isIntlayerFieldMetadata(metadata) ? metadata : undefined;
};
