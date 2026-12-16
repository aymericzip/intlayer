import {
  INTLAYER_METADATA_KEY,
  type IntlayerFieldMetadata,
  isReferenceMetadata,
  isTranslatableMetadata,
  type ReferenceMetadata,
  type TranslatableMetadata,
} from './fieldMetadata';

/** Primitive types of JSON Schema. */
export type JsonSchemaType =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'object'
  | 'array'
  | 'null';

/**
 * Subset of JSON Schema (draft 2020-12) produced by `z.toJSONSchema` for the
 * constructs a table accepts, plus the `intlayer` metadata key.
 */
export type JsonSchemaNode = {
  type?: JsonSchemaType | JsonSchemaType[];
  properties?: Record<string, JsonSchemaNode>;
  required?: string[];
  additionalProperties?: boolean | JsonSchemaNode;
  items?: JsonSchemaNode;
  prefixItems?: JsonSchemaNode[];
  anyOf?: JsonSchemaNode[];
  oneOf?: JsonSchemaNode[];
  allOf?: JsonSchemaNode[];
  enum?: unknown[];
  const?: unknown;
  format?: string;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  multipleOf?: number;
  minItems?: number;
  maxItems?: number;
  default?: unknown;
  description?: string;
  title?: string;
  [INTLAYER_METADATA_KEY]?: IntlayerFieldMetadata | DateMetadata;
};

/**
 * Marks a `z.date()` field: serialized as an ISO 8601 string, stored as a date.
 * Distinguishes it from `z.iso.datetime()`, which stays a string.
 */
export type DateMetadata = { date: true };

/** Kind of value a field holds, as the CMS, filters and storage see it. */
export type FieldKind =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'date'
  | 'enum'
  | 'literal'
  | 'array'
  | 'object'
  | 'any'
  | 'unsupported';

/** Description of one field of a table, at any depth. */
export type TableField = {
  /** Dotted path from the record root (`title`, `seo.description`, `items[].label`). */
  path: string;
  /** Last segment of the path. */
  name: string;
  /** Nesting level: `0` for a top-level field. */
  depth: number;
  kind: FieldKind;
  /** Absent from `required`. */
  optional: boolean;
  /** Accepts `null`. */
  nullable: boolean;
  /** Declares a `default`. */
  hasDefault: boolean;
  /** Inside the element of an array. */
  insideArray: boolean;
  /** Schema of the value, without the `null` branch. */
  schema: JsonSchemaNode;
  translatable?: TranslatableMetadata;
  /** Reference carried by the field or, for an array, by its elements. */
  reference?: ReferenceMetadata & { many: boolean };
};

/** Fields of a table, flattened. */
export type TableSchemaAnalysis = {
  fields: TableField[];
  /** Fields indexed by path. */
  fieldsByPath: Map<string, TableField>;
  /** Paths of the translatable fields. */
  translatablePaths: string[];
  /** Reference fields (top-level only in V1). */
  references: TableField[];
};

/**
 * Splits a nullable schema (`anyOf: [X, { type: 'null' }]` or
 * `type: ['string', 'null']`) into its value branch.
 *
 * @param schema - Property schema.
 * @returns The value branch and whether `null` is accepted.
 */
export const unwrapNullable = (
  schema: JsonSchemaNode
): { schema: JsonSchemaNode; nullable: boolean } => {
  const branches = schema.anyOf ?? schema.oneOf;

  if (branches) {
    const valueBranches = branches.filter((branch) => branch.type !== 'null');

    if (valueBranches.length === 1 && valueBranches.length < branches.length) {
      const { anyOf: _anyOf, oneOf: _oneOf, ...rest } = schema;

      return {
        schema: { ...rest, ...valueBranches[0] },
        nullable: true,
      };
    }
  }

  if (Array.isArray(schema.type) && schema.type.includes('null')) {
    const valueTypes = schema.type.filter((type) => type !== 'null');

    return {
      schema: {
        ...schema,
        type: valueTypes.length === 1 ? valueTypes[0] : valueTypes,
      },
      nullable: true,
    };
  }

  return { schema, nullable: false };
};

/** Reads the `intlayer` metadata of a JSON Schema node. */
const getNodeMetadata = (
  schema: JsonSchemaNode
): IntlayerFieldMetadata | DateMetadata | undefined =>
  schema[INTLAYER_METADATA_KEY];

/** Whether a node is a `z.date()` field. */
export const isDateNode = (schema: JsonSchemaNode): boolean =>
  (getNodeMetadata(schema) as DateMetadata | undefined)?.date === true;

/**
 * Determines the {@link FieldKind} of a value schema (already unwrapped from
 * `null`).
 *
 * @param schema - Value schema.
 */
export const getFieldKind = (schema: JsonSchemaNode): FieldKind => {
  if (isDateNode(schema)) return 'date';
  if (schema.const !== undefined) return 'literal';
  if (Array.isArray(schema.enum)) return 'enum';
  if (schema.anyOf || schema.oneOf || schema.allOf || schema.prefixItems) {
    return 'unsupported';
  }
  if (Array.isArray(schema.type)) return 'unsupported';

  switch (schema.type) {
    case 'string':
    case 'number':
    case 'integer':
    case 'boolean':
    case 'array':
      return schema.type;
    case 'object':
      return typeof schema.additionalProperties === 'object'
        ? 'unsupported'
        : 'object';
    case undefined:
      return 'any';
    default:
      return 'unsupported';
  }
};

/** Walk state while flattening a schema. */
type WalkContext = {
  pathPrefix: string;
  depth: number;
  insideArray: boolean;
  fields: TableField[];
};

/** Adds an object's properties to the flattened field list, recursively. */
const collectObjectFields = (
  objectSchema: JsonSchemaNode,
  context: WalkContext
): void => {
  const requiredFields = new Set(objectSchema.required ?? []);

  for (const [name, propertySchema] of Object.entries(
    objectSchema.properties ?? {}
  )) {
    const { schema, nullable } = unwrapNullable(propertySchema);
    const path = context.pathPrefix ? `${context.pathPrefix}.${name}` : name;
    const kind = getFieldKind(schema);
    const metadata = getNodeMetadata(schema) as
      | IntlayerFieldMetadata
      | undefined;
    const elementMetadata =
      kind === 'array' && schema.items
        ? (getNodeMetadata(unwrapNullable(schema.items).schema) as
            | IntlayerFieldMetadata
            | undefined)
        : undefined;

    const field: TableField = {
      path,
      name,
      depth: context.depth,
      kind,
      optional: !requiredFields.has(name),
      nullable,
      hasDefault: schema.default !== undefined,
      insideArray: context.insideArray,
      schema,
      ...(isTranslatableMetadata(metadata) ? { translatable: metadata } : {}),
      ...(isReferenceMetadata(metadata)
        ? { reference: { ...metadata, many: false } }
        : {}),
      ...(isReferenceMetadata(elementMetadata)
        ? { reference: { ...elementMetadata, many: true } }
        : {}),
    };

    context.fields.push(field);

    if (kind === 'object') {
      collectObjectFields(schema, {
        ...context,
        pathPrefix: path,
        depth: context.depth + 1,
      });
    }

    if (kind === 'array' && schema.items) {
      const element = unwrapNullable(schema.items).schema;

      if (getFieldKind(element) === 'object') {
        collectObjectFields(element, {
          ...context,
          pathPrefix: `${path}[]`,
          depth: context.depth + 1,
          insideArray: true,
        });
      }
    }
  }
};

/**
 * Flattens the JSON Schema of a table into the list of its fields, with their
 * kind, optionality and Intlayer metadata.
 *
 * @param tableSchema - Root JSON Schema (an object).
 */
export const analyzeTableSchema = (
  tableSchema: JsonSchemaNode
): TableSchemaAnalysis => {
  const fields: TableField[] = [];

  collectObjectFields(tableSchema, {
    pathPrefix: '',
    depth: 0,
    insideArray: false,
    fields,
  });

  return {
    fields,
    fieldsByPath: new Map(fields.map((field) => [field.path, field])),
    translatablePaths: fields
      .filter((field) => field.translatable)
      .map((field) => field.path),
    references: fields.filter((field) => field.reference && field.depth === 0),
  };
};

/**
 * Depth of a JSON Schema: `1` for a flat object.
 *
 * @param schema - Any node.
 */
export const getSchemaDepth = (schema: JsonSchemaNode): number => {
  const { schema: valueSchema } = unwrapNullable(schema);
  const children: JsonSchemaNode[] = [
    ...Object.values(valueSchema.properties ?? {}),
    ...(valueSchema.items ? [valueSchema.items] : []),
  ];

  if (children.length === 0) return 0;

  const childDepth = Math.max(...children.map(getSchemaDepth));

  return valueSchema.type === 'object' ? childDepth + 1 : childDepth;
};
