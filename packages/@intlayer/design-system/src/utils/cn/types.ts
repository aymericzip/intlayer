import type {
  ORDERED_MODIFIERS,
  OVERRIDDEN_GROUPS,
  PREFIXED_CLASSES,
  STANDALONE_CLASSES,
} from './classTable';

/** Anything accepted as a class: falsy values are ignored. */
export type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | readonly ClassValue[]
  | { readonly [className: string]: unknown };

/* ------------------------------- Helpers -------------------------------- */

type IsNever<Type> = [Type] extends [never] ? true : false;

type IsUnion<Type, Member = Type> = Type extends unknown
  ? [Member] extends [Type]
    ? false
    : true
  : never;

/** Whether a string is not fully known: `string` or `${number}px`. */
type IsWide<Text extends string> = true extends (
  Text extends unknown
    ? Record<never, never> extends Record<Text, 1>
      ? true
      : false
    : never
)
  ? true
  : false;

type JoinText<First extends string, Second extends string> = First extends ''
  ? Second
  : Second extends ''
    ? First
    : `${First} ${Second}`;

type Count<
  Text extends string,
  Character extends string,
  Counter extends unknown[] = [],
> = Text extends `${string}${Character}${infer Rest}`
  ? Count<Rest, Character, [...Counter, 1]>
  : Counter['length'];

/** Whether every bracket opened in a text is closed. */
type IsBalanced<Text extends string> =
  Text extends `${string}${'[' | '('}${string}`
    ? [Count<Text, '['>, Count<Text, '('>] extends [
        Count<Text, ']'>,
        Count<Text, ')'>,
      ]
      ? true
      : false
    : true;

/* -------------------------------- Values -------------------------------- */

/** Typed `resolveClassValue`. One member per possible text. */
type ClassText<Value> = Value extends string
  ? Value
  : Value extends boolean | null | undefined | 0
    ? ''
    : Value extends number | bigint
      ? `${Value}`
      : Value extends readonly [infer First, ...infer Rest]
        ? JoinText<ClassText<First>, ClassText<Rest>>
        : Value extends readonly []
          ? ''
          : string;

/** Alternatives followed in a call. Beyond, the result is `string`. */
type AlternativeBudget = [1, 1, 1];

/** An optional class costs 1, a choice between classes 2. */
type Spend<Budget extends unknown[], Text extends string> =
  IsUnion<Text> extends false
    ? Budget
    : IsUnion<Exclude<Text, ''>> extends true
      ? Budget extends [1, 1, ...infer Rest]
        ? Rest
        : never
      : Budget extends [1, ...infer Rest]
        ? Rest
        : never;

/** Joins class values, `string` as soon as one is not known. */
type JoinValues<
  Values extends readonly unknown[],
  Budget extends unknown[] = AlternativeBudget,
  Text extends string = '',
> = Values extends readonly [infer First, ...infer Rest]
  ? IsWide<ClassText<First>> extends true
    ? string
    : IsNever<Spend<Budget, ClassText<First>>> extends true
      ? string
      : JoinValues<
          Rest,
          Spend<Budget, ClassText<First>>,
          JoinText<Text, ClassText<First>>
        >
  : Values extends readonly []
    ? Text
    : string;

/* ------------------------------- Patterns ------------------------------- */

type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
type Letter =
  | (
      | 'a'
      | 'b'
      | 'c'
      | 'd'
      | 'e'
      | 'f'
      | 'g'
      | 'h'
      | 'i'
      | 'j'
      | 'k'
      | 'l'
      | 'm'
    )
  | (
      | 'n'
      | 'o'
      | 'p'
      | 'q'
      | 'r'
      | 's'
      | 't'
      | 'u'
      | 'v'
      | 'w'
      | 'x'
      | 'y'
      | 'z'
    );
type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type LengthUnit =
  | ('%' | 'px' | 'em' | 'rem' | 'pt' | 'pc' | 'in' | 'cm' | 'mm' | 'cap')
  | ('ch' | 'ex' | 'lh' | 'rlh' | 'vh' | 'vw' | 'vi' | 'vb' | 'vmin' | 'vmax')
  | `${'s' | 'd' | 'l'}v${'h' | 'w' | 'i' | 'b' | 'min' | 'max'}`
  | `cq${'w' | 'h' | 'i' | 'b' | 'min' | 'max'}`;
type ColorFunction =
  | ('rgb' | 'rgba' | 'hsl' | 'hsla' | 'hwb' | 'lab' | 'lch' | 'oklab')
  | ('oklch' | 'color-mix');
type ImageFunction =
  | ('url' | 'image' | 'image-set' | 'cross-fade' | 'element')
  | `${'' | 'repeating-'}${'linear' | 'radial' | 'conic'}-gradient`;
type ShadowOffset = `${'' | '-'}${number}${string}` | '0';

/** Patterns decided by the shape of the value. */
type SimplePatterns = {
  '<any>': string;
  '<name>': `${Letter | Uppercase<Letter> | Digit | '-' | '_'}${string}`;
  '<number>': `${number}`;
  '<integer>': `${bigint}`;
  '<percent>': `${number}%`;
  '<fraction>': `${number}/${number}`;
  '<size>': Size | `${number}${Size}`;
  '<arbitrary>': `[${string}]` | `(${string})`;
  '<[any]>': `[${string}]`;
  '<(any)>': `(${string})`;
};

/** Labels of the patterns written `[label:value]` or `(label:value)`. */
type ValueLabels = {
  '<length>': 'length';
  '<[length]>': 'length';
  '<[number]>': 'number';
  '<position>': 'position' | 'percentage';
  '<bg-size>': 'length' | 'size' | 'bg-size';
  '<image>': 'image' | 'url';
  '<shadow>': 'shadow';
  '<weight>': 'number' | 'weight';
  '<family>': 'family-name';
};

/** Names of the patterns usable in the class table. */
export type ClassPatternName = keyof SimplePatterns | keyof ValueLabels;

type IsLength<Value extends string> =
  Value extends `${ColorFunction}(${string})`
    ? false
    : Value extends
          | '0'
          | `${string}${Digit}${LengthUnit}${string}`
          | `${string}${'calc' | 'min' | 'max' | 'clamp'}(${string})${string}`
      ? true
      : false;

type IsShadow<Value extends string> =
  Value extends `${'' | 'inset_'}${ShadowOffset}_${ShadowOffset}`
    ? true
    : false;

/** Whether an unlabelled `[value]` belongs to one of the patterns. */
type MatchesContent<
  Name extends keyof ValueLabels,
  Value extends string,
> = true extends (
  Name extends '<length>' | '<[length]>'
    ? IsLength<Value>
    : Name extends '<[number]>'
      ? Value extends `${number}`
        ? true
        : false
      : Name extends '<image>'
        ? Value extends `${ImageFunction}(${string})`
          ? true
          : false
        : Name extends '<shadow>'
          ? IsShadow<Value>
          : Name extends '<weight>'
            ? true
            : false
)
  ? true
  : false;

/** `length` in `length:var(--size)`, `never` without a label. */
type ValueLabel<Value extends string> = Value extends `${infer Label}:${string}`
  ? Label extends `${string}${'(' | ',' | '.' | '#' | '/' | "'" | '"'}${string}`
    ? never
    : Label
  : never;

type MatchesLabelled<
  Name extends keyof ValueLabels,
  Value extends string,
> = Value extends `[${infer Content}]`
  ? IsNever<ValueLabel<Content>> extends true
    ? MatchesContent<Name, Content>
    : ValueLabel<Content> extends ValueLabels[Name]
      ? true
      : false
  : Value extends `(${infer Content})`
    ? IsNever<ValueLabel<Content>> extends true
      ? IsNever<Extract<Name, '<shadow>' | '<weight>'>> extends true
        ? false
        : true
      : ValueLabel<Content> extends ValueLabels[Exclude<
            Name,
            '<[length]>' | '<[number]>'
          >]
        ? true
        : false
    : false;

/** Whether a value is one of those of a row of the class table. */
type MatchesValue<Expected extends string, Value extends string> =
  Value extends Exclude<Expected, '' | ClassPatternName>
    ? true
    : Value extends SimplePatterns[Expected & keyof SimplePatterns]
      ? true
      : IsNever<Expected & keyof ValueLabels> extends true
        ? false
        : MatchesLabelled<Expected & keyof ValueLabels, Value>;

/* -------------------------------- Groups -------------------------------- */

type StandaloneRow = (typeof STANDALONE_CLASSES)[number];
type StandaloneGroups = {
  [
    Row in StandaloneRow as Row extends readonly [string, ...infer ClassNames]
      ? ClassNames[number]
      : never
  ]: Row[0];
};

type Table = typeof PREFIXED_CLASSES;

type GroupName<Prefix extends string, Name> = Name extends '' | `-${string}`
  ? `${Prefix}${Name}`
  : Name;

type FindRow<
  Rows,
  Prefix extends string,
  Value extends string,
> = Rows extends readonly [infer Row, ...infer Rest]
  ? Row extends readonly [infer Name, ...infer Expected extends string[]]
    ? MatchesValue<Expected[number], Value> extends true
      ? GroupName<Prefix, Name>
      : FindRow<Rest, Prefix, Value>
    : never
  : never;

/** Group of a class made of a prefix only, like `border`. */
type FindBareGroup<Rows, Prefix extends string> = Rows extends readonly [
  infer Row,
  ...infer Rest,
]
  ? Row extends readonly [infer Name, ...infer Expected]
    ? '' extends Expected[number]
      ? GroupName<Prefix, Name>
      : FindBareGroup<Rest, Prefix>
    : never
  : never;

type BareGroup<ClassName extends string> = ClassName extends keyof Table
  ? FindBareGroup<Table[ClassName], ClassName>
  : never;

type PrefixGroup<
  Prefix extends string,
  Value extends string,
> = Prefix extends keyof Table ? FindRow<Table[Prefix], Prefix, Value> : never;

type Fallback<Type, Otherwise> = [Type] extends [never] ? Otherwise : Type;

/** Tries the longest prefix first, like `getClassGroup`. */
type FindPrefix<
  Prefix extends string,
  Value extends string,
> = Value extends `${'[' | '('}${string}`
  ? PrefixGroup<Prefix, Value>
  : Value extends `${infer Head}-${infer Tail}`
    ? Fallback<
        FindPrefix<`${Prefix}-${Head}`, Tail>,
        PrefixGroup<Prefix, Value>
      >
    : Fallback<BareGroup<`${Prefix}-${Value}`>, PrefixGroup<Prefix, Value>>;

type NamedGroup<ClassName extends string> =
  ClassName extends keyof StandaloneGroups
    ? StandaloneGroups[ClassName]
    : ClassName extends `${infer Prefix}-${infer Value}`
      ? FindPrefix<Prefix, Value>
      : BareGroup<ClassName>;

type SimpleGroup<ClassName extends string> =
  ClassName extends `[${infer Content}]`
    ? Content extends `${infer Property}:${string}`
      ? Property extends ''
        ? never
        : `[${Property}`
      : never
    : ClassName extends `-${infer Positive}`
      ? NamedGroup<Positive>
      : NamedGroup<ClassName>;

/** `text-sm` in `text-sm/6`: the text before the last top-level slash. */
type WithoutPostfix<
  ClassName extends string,
  Start extends string = '',
> = ClassName extends `${infer Head}/${infer Tail}`
  ? IsBalanced<`${Start}${Head}`> extends true
    ? Fallback<WithoutPostfix<Tail, `${Start}${Head}/`>, `${Start}${Head}`>
    : WithoutPostfix<Tail, `${Start}${Head}/`>
  : never;

/** Typed `getClassGroup`, with the `/50` postfix. */
type ClassGroup<ClassName extends string> =
  ClassName extends `@container${'' | '-size' | '-normal'}/${string}`
    ? '@container-name'
    : ClassName extends `${string}/${string}`
      ? Fallback<SimpleGroup<WithoutPostfix<ClassName>>, SimpleGroup<ClassName>>
      : SimpleGroup<ClassName>;

type OverriddenGroup<Group> = Group extends keyof typeof OVERRIDDEN_GROUPS
  ? (typeof OVERRIDDEN_GROUPS)[Group][number]
  : never;

/* --------------------------------- Merge -------------------------------- */

/** `[['hover', 'focus'], 'p-2']` for `hover:focus:p-2`. */
type SplitModifiers<
  ClassName extends string,
  Modifiers extends string[] = [],
  Start extends string = '',
> = ClassName extends `${infer Head}:${infer Tail}`
  ? IsBalanced<`${Start}${Head}`> extends true
    ? SplitModifiers<Tail, [...Modifiers, `${Start}${Head}`]>
    : SplitModifiers<Tail, Modifiers, `${Start}${Head}:`>
  : [Modifiers, `${Start}${ClassName}`];

type OrderedModifier = (typeof ORDERED_MODIFIERS)[number] | `[${string}`;

type JoinModifiers<Modifiers extends string[]> = Modifiers extends [
  infer First extends string,
  ...infer Rest extends string[],
]
  ? Rest extends []
    ? First
    : `${First}:${JoinModifiers<Rest>}`
  : '';

/**
 * Every spelling of the modifiers. Two unordered modifiers can be swapped;
 * with three or more, only the same order is recognized.
 */
type ModifierSpellings<Modifiers extends string[]> = Modifiers extends [
  infer First extends string,
  infer Second extends string,
]
  ?
      | `${First}:${Second}`
      | (IsNever<Extract<First | Second, OrderedModifier>> extends true
          ? `${Second}:${First}`
          : never)
  : JoinModifiers<Modifiers>;

/** Modifier spellings, importance and group of a class. */
type Describe<ClassName extends string> =
  SplitModifiers<ClassName> extends [
    infer Modifiers extends string[],
    infer Base extends string,
  ]
    ? Base extends `${infer Important}!` | `!${infer Important}`
      ? [ModifierSpellings<Modifiers>, '!', ClassGroup<Important>]
      : [ModifierSpellings<Modifiers>, '', ClassGroup<Base>]
    : never;

type SplitClasses<
  Text extends string,
  ClassNames extends string[] = [],
> = Text extends `${infer First} ${infer Rest}`
  ? SplitClasses<Rest, First extends '' ? ClassNames : [...ClassNames, First]>
  : Text extends ''
    ? ClassNames
    : [...ClassNames, Text];

/** From the last class to the first, dropping what is already claimed. */
type MergeClasses<
  ClassNames extends string[],
  Claimed extends string = never,
  Result extends string = '',
> = ClassNames extends [
  ...infer Rest extends string[],
  infer ClassName extends string,
]
  ? Describe<ClassName> extends [
      infer Modifier extends string,
      infer Importance extends string,
      infer Group extends string,
    ]
    ? IsNever<Group> extends true
      ? MergeClasses<Rest, Claimed, JoinText<ClassName, Result>>
      : `${Modifier}${Importance} ${Group}` extends Claimed
        ? MergeClasses<Rest, Claimed, Result>
        : MergeClasses<
            Rest,
            | Claimed
            | `${Modifier}${Importance} ${Group | OverriddenGroup<Group>}`,
            JoinText<ClassName, Result>
          >
    : never
  : Result;

/** Every alternative of the text on its own. */
type MergeText<Text extends string> = Text extends unknown
  ? string extends Text
    ? string
    : Text extends `${string}${'\n' | '\t' | '\r'}${string}`
      ? string
      : MergeClasses<SplitClasses<Text>>
  : never;

/**
 * Classes returned by `cn` for these arguments: the exact class list when they
 * are literals, one member per alternative (up to three conditions), `string`
 * otherwise.
 *
 * @example
 * type Classes = MergedClassName<['p-2 text-sm', 'p-4']>; // 'text-sm p-4'
 */
export type MergedClassName<Values extends readonly unknown[]> =
  string extends Values[number] ? string : MergeText<JoinValues<Values>>;

/* ------------------------------- Variants ------------------------------- */

/** Classes of each value, by variant. */
export type VariantSchema = {
  readonly [variant: string]: { readonly [value: string]: ClassValue };
};

type VariantValue<Value> = Value extends 'true' | 'false' ? boolean : Value;

/** Values chosen for the variants. `null` leaves a variant out. */
export type VariantSelection<Schema> = {
  readonly [Variant in keyof Schema]?:
    | VariantValue<keyof Schema[Variant]>
    | null
    | undefined;
};

type ClassProps =
  | { class?: ClassValue; className?: never }
  | { class?: never; className?: ClassValue };

export type CompoundVariant<Schema> = {
  readonly [Variant in keyof Schema]?:
    | VariantValue<keyof Schema[Variant]>
    | readonly VariantValue<keyof Schema[Variant]>[];
} & ClassProps;

/** Value of a variant, the default one when it is not chosen. */
type ChosenValue<Props, Defaults, Variant> = Variant extends keyof Props
  ? [Props[Variant]] extends [undefined]
    ? DefaultValue<Defaults, Variant>
    : undefined extends Props[Variant]
      ? Exclude<Props[Variant], undefined> | DefaultValue<Defaults, Variant>
      : Props[Variant]
  : DefaultValue<Defaults, Variant>;

type DefaultValue<Defaults, Variant> = Variant extends keyof Defaults
  ? Defaults[Variant]
  : null;

/** Classes of a variant, `string` when its value is not known. */
type VariantText<Values, Value> =
  IsUnion<Value> extends true
    ? string
    : Value extends string | number | boolean
      ? `${Value}` extends keyof Values
        ? ClassText<Values[`${Value}`]>
        : string extends Value
          ? string
          : ''
      : '';

/** Variants in the order of the result, `never` when it is not known. */
type VariantOrder<Schema, Order extends readonly unknown[]> =
  IsNever<keyof Schema> extends true
    ? []
    : IsUnion<keyof Schema> extends false
      ? [keyof Schema]
      : IsNever<Exclude<keyof Schema, Order[number]>> extends true
        ? Order
        : never;

type VariantTexts<
  Schema,
  Defaults,
  Props,
  Order extends readonly unknown[],
  Texts extends string[] = [],
> = Order extends readonly [infer Variant extends keyof Schema, ...infer Rest]
  ? VariantTexts<
      Schema,
      Defaults,
      Props,
      Rest,
      [
        ...Texts,
        VariantText<Schema[Variant], ChosenValue<Props, Defaults, Variant>>,
      ]
    >
  : Texts;

/** One member per condition of a compound: all must be `'match'`. */
type CompoundMatches<Compound, Defaults, Props> = {
  [Variant in Exclude<keyof Compound, 'class' | 'className'>]: IsUnion<
    ChosenValue<Props, Defaults, Variant>
  > extends true
    ? 'unknown'
    : [ChosenValue<Props, Defaults, Variant>] extends [
          Compound[Variant] extends readonly unknown[]
            ? Compound[Variant][number]
            : Compound[Variant],
        ]
      ? 'match'
      : 'mismatch';
}[Exclude<keyof Compound, 'class' | 'className'>];

type ClassPropsTexts<Props> = [
  Props extends { readonly class: infer Value } ? ClassText<Value> : '',
  Props extends { readonly className: infer Value } ? ClassText<Value> : '',
];

type CompoundTexts<
  Compounds extends readonly unknown[],
  Defaults,
  Props,
  Texts extends string[] = [],
> = Compounds extends readonly [infer Compound, ...infer Rest]
  ? CompoundTexts<
      Rest,
      Defaults,
      Props,
      'mismatch' extends CompoundMatches<Compound, Defaults, Props>
        ? Texts
        : 'unknown' extends CompoundMatches<Compound, Defaults, Props>
          ? [...Texts, string]
          : [...Texts, ...ClassPropsTexts<Compound>]
    >
  : Texts;

type VariantResult<
  Base,
  Schema,
  Order extends readonly unknown[],
  Defaults,
  Compounds extends readonly unknown[],
  Props,
> =
  IsNever<VariantOrder<Schema, Order>> extends true
    ? string
    : JoinValues<
        [
          Base,
          ...VariantTexts<Schema, Defaults, Props, VariantOrder<Schema, Order>>,
          ...CompoundTexts<Compounds, Defaults, Props>,
          ...ClassPropsTexts<Props>,
        ]
      >;

/** Function created by `cva`. */
export type VariantFunction<
  Base,
  Schema,
  Order extends readonly unknown[],
  Defaults,
  Compounds extends readonly unknown[],
> = {
  <
    const Props extends VariantSelection<Schema> & ClassProps = Record<
      never,
      never
    >,
  >(
    props?: Props & {
      readonly [
        Unknown in Exclude<keyof Props, keyof Schema | 'class' | 'className'>
      ]: never;
    }
  ): VariantResult<Base, Schema, Order, Defaults, Compounds, Props>;
  /** Only in the types, never set: lets other types read the declaration. */
  readonly definition?: [Base, Schema, Order, Defaults, Compounds];
};

type VariantDefinition = readonly [
  unknown,
  unknown,
  readonly unknown[],
  unknown,
  readonly unknown[],
];
type AnyVariantFunction = { readonly definition?: VariantDefinition };

/** Props of the variants of a function created by `cva`. */
export type VariantProps<Variants extends AnyVariantFunction> = {
  -readonly [
    Variant in keyof VariantSelection<NonNullable<Variants['definition']>[1]>
  ]: VariantSelection<NonNullable<Variants['definition']>[1]>[Variant];
};

/**
 * Exact classes given by a `cva` function for these props, defaults included.
 * `string` when a prop is not a literal, or when the function has several
 * variants without an `order`.
 *
 * @example
 * type Classes = VariantClassName<
 *   typeof buttonVariants,
 *   { variant: 'outline'; size: 'sm' }
 * >;
 */
export type VariantClassName<
  Variants extends AnyVariantFunction,
  Props extends VariantProps<Variants> & ClassProps,
> =
  NonNullable<Variants['definition']> extends readonly [
    infer Base,
    infer Schema,
    infer Order extends readonly unknown[],
    infer Defaults,
    infer Compounds extends readonly unknown[],
  ]
    ? VariantResult<Base, Schema, Order, Defaults, Compounds, Props>
    : never;
