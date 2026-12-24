import { resolveClassValue } from './resolveClassValue';
import type {
  ClassValue,
  CompoundVariant,
  VariantFunction,
  VariantSchema,
  VariantSelection,
} from './types';

type VariantConfig<Schema, Order, Defaults, Compounds> = {
  /** Classes of each value, by variant. */
  variants?: Schema;
  /**
   * Order of the variants in the result, by default the one of `variants`.
   *
   * Types cannot read the order of an object: list every variant for the
   * result to be typed with its exact classes rather than `string`.
   */
  order?: Order;
  defaultVariants?: Defaults;
  /** Classes added when several variants have the given values. */
  compoundVariants?: Compounds;
};

/**
 * Declares the classes of a component by variant. Classes are joined, not
 * merged: wrap the result in `cn` when they can conflict.
 *
 * @example
 * const badge = cva('rounded', {
 *   variants: { size: { sm: 'text-xs', md: 'text-sm' } },
 *   defaultVariants: { size: 'sm' },
 * });
 *
 * badge({ size: 'md', className: 'mt-2' }); // 'rounded text-sm mt-2'
 */
export const cva = <
  const Base extends ClassValue,
  const Schema extends VariantSchema = Record<never, never>,
  const Order extends readonly (keyof Schema)[] = readonly [],
  const Defaults extends VariantSelection<Schema> = Record<never, never>,
  const Compounds extends readonly CompoundVariant<Schema>[] = readonly [],
>(
  base: Base,
  config: VariantConfig<Schema, Order, Defaults, Compounds> = {}
): VariantFunction<Base, Schema, Order, Defaults, Compounds> => {
  const { compoundVariants = [] } = config;
  const variants: VariantSchema = config.variants ?? {};
  const defaults = (config.defaultVariants ?? {}) as Record<string, unknown>;
  const baseText = resolveClassValue(base);

  const slots = [
    ...new Set([
      ...((config.order ?? []) as string[]),
      ...Object.keys(variants),
    ]),
  ].map((name) => {
    const texts = Object.entries(variants[name] ?? {}).map(
      ([value, classValue]) => [value, resolveClassValue(classValue)] as const
    );

    return {
      name,
      // Index 0 is a variant left out
      texts: ['', ...texts.map(([, text]) => text)],
      indexes: new Map(texts.map(([value], index) => [value, index + 1])),
    };
  });

  /** Results without `className`, by combination of values. */
  const cache = new Map<number, string>();

  const getValue = (
    props: Record<string, unknown> | undefined,
    name: string
  ): unknown => {
    const value = props?.[name];

    return value === undefined || value === '' ? defaults[name] : value;
  };

  const createText = (props: Record<string, unknown> | undefined): string => {
    const texts = slots.map(
      ({ name, texts, indexes }) =>
        texts[indexes.get(String(getValue(props, name))) ?? 0]
    );

    for (const {
      class: classValue,
      className,
      ...conditions
    } of compoundVariants as readonly Record<string, ClassValue>[]) {
      const isMatching = Object.entries(conditions).every(([name, expected]) =>
        Array.isArray(expected)
          ? expected.includes(getValue(props, name))
          : expected === getValue(props, name)
      );

      if (isMatching) texts.push(resolveClassValue([classValue, className]));
    }

    return resolveClassValue([baseText, ...texts]);
  };

  const getClassName = (
    props?: Record<string, unknown> & {
      class?: ClassValue;
      className?: ClassValue;
    }
  ): string => {
    let cacheKey = 0;

    for (const { name, texts, indexes } of slots) {
      const index = indexes.get(String(getValue(props, name))) ?? 0;
      cacheKey = cacheKey * texts.length + index;
    }

    let text = cache.get(cacheKey);

    if (text === undefined) {
      text = createText(props);
      cache.set(cacheKey, text);
    }

    return props?.class || props?.className
      ? resolveClassValue([text, props.class, props.className])
      : text;
  };

  return getClassName as VariantFunction<
    Base,
    Schema,
    Order,
    Defaults,
    Compounds
  >;
};
