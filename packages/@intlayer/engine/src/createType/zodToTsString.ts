/** Options of {@link zodToTsString}. */
export type ZodToTsStringOptions = {
  /**
   * Type of `z.date()`. Default `any`: dictionaries store dates as strings,
   * while Intlayer Database revives them as `Date`.
   */
  dateType?: string;
};

/**
 * Prints the TypeScript type of a zod schema, for the generated registries.
 *
 * @param schema - Zod schema (real or serialized definition).
 * @param options - Printing options.
 */
export const zodToTsString = (
  schema: any,
  options: ZodToTsStringOptions = {}
): string => {
  const format = (inner: unknown): string => zodToTsString(inner, options);

  if (!schema) return 'any';

  // Support both real Zod objects (_def) and serialized versions (def or nested)
  const def = schema._def ?? schema.def ?? schema;

  // Handle serialized type names (sometimes 'type' instead of 'typeName')
  const typeName = def.typeName ?? def.type;

  switch (typeName) {
    case 'ZodString':
    case 'string':
      return 'string';
    case 'ZodNumber':
    case 'number':
      return 'number';
    case 'ZodBoolean':
    case 'boolean':
      return 'boolean';
    case 'ZodNull':
    case 'null':
      return 'null';
    case 'ZodUndefined':
    case 'undefined':
      return 'undefined';
    case 'ZodArray':
    case 'array':
      return `Array<${format(def.element ?? def.type)}>`;
    case 'ZodObject':
    case 'object': {
      const shape = typeof def.shape === 'function' ? def.shape() : def.shape;
      if (!shape) return 'Record<string, any>';

      const entries = Object.entries(shape)
        .map(
          ([k, v]: [string, any]) =>
            `      ${JSON.stringify(k)}${['optional', 'ZodOptional', 'default', 'ZodDefault'].includes(v?._def?.type ?? v?._def?.typeName) ? '?' : ''}: ${format(v)};`
        )
        .join('\n');
      return `{\n${entries}\n    }`;
    }
    case 'ZodOptional':
    case 'optional':
      return `${format(def.innerType ?? def.wrapped)} | undefined`;
    case 'ZodNullable':
    case 'nullable':
      return `${format(def.innerType ?? def.wrapped)} | null`;
    case 'ZodUnion':
    case 'union': {
      const options = def.options ?? [];
      return options.map(format).join(' | ');
    }
    case 'ZodDefault':
    case 'default':
    case 'ZodCatch':
    case 'catch':
    case 'ZodReadonly':
    case 'readonly':
      return format(def.innerType);
    case 'ZodRecord':
    case 'record':
      return `Record<${format(def.keyType)}, ${format(def.valueType)}>`;
    case 'ZodTuple':
    case 'tuple':
      return `[${(def.items ?? []).map(format).join(', ')}${def.rest ? `, ...${format(def.rest)}[]` : ''}]`;
    case 'ZodIntersection':
    case 'intersection':
      return `${format(def.left)} & ${format(def.right)}`;
    case 'ZodEnum':
    case 'enum': {
      const values = def.values ?? Object.values(def.entries ?? {});
      return (
        values.map((value: unknown) => JSON.stringify(value)).join(' | ') ||
        'never'
      );
    }
    case 'ZodLiteral':
    case 'literal': {
      const values = def.values ?? [def.value];
      return values.map((value: unknown) => JSON.stringify(value)).join(' | ');
    }
    case 'ZodDate':
    case 'date':
      return options.dateType ?? 'any';
    default:
      return 'any';
  }
};

/** Generate the content of the module augmentation file */
