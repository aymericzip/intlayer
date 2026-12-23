import type { GetNestingResult } from '@intlayer/core/interpreter';
import type { ValidDotPathsFor } from '@intlayer/core/transpiler';
import type { DictionaryKeys } from '@intlayer/types/module_augmentation';
import type { TOptions, TypeOptions } from 'i18next';

/**
 * Dictionaries declared as fallback namespaces through i18next's own type
 * declaration, so a key found only there type-checks as it resolves at
 * runtime. `never` when nothing is declared.
 *
 * @example
 * ```ts
 * declare module 'i18next' {
 *   interface CustomTypeOptions {
 *     fallbackNS: 'common';
 *   }
 * }
 * ```
 */
export type FallbackNamespaceKeys = TypeOptions extends {
  fallbackNS: infer FallbackNamespace;
}
  ? (FallbackNamespace extends readonly (infer FallbackNamespaceEntry)[]
      ? FallbackNamespaceEntry
      : FallbackNamespace) &
      DictionaryKeys
  : never;

/** CLDR plural categories i18next appends to a key: `clicks_one`. */
type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';

/**
 * The key i18next resolves a plural-suffixed path through, as its own
 * typings do: `clicks` for `clicks_one`, `place` for `place_ordinal_one`.
 * `never` for a path without a plural suffix.
 */
type PluralBaseKey<Path> =
  Path extends `${infer BaseKey}_ordinal_${PluralCategory}`
    ? BaseKey
    : Path extends `${infer BaseKey}_${PluralCategory}`
      ? BaseKey
      : never;

/**
 * Keys `t()` accepts for dictionary `N`: its dot-paths, and the base key of
 * each plural-suffixed one (`t('clicks', { count })` with `clicks_one`).
 */
type TranslatablePaths<N extends DictionaryKeys> =
  | ValidDotPathsFor<N>
  | PluralBaseKey<ValidDotPathsFor<N>>;

/** Dot-paths of every fallback dictionary. */
type FallbackDotPaths<Namespace = FallbackNamespaceKeys> =
  Namespace extends DictionaryKeys ? TranslatablePaths<Namespace> : never;

/** Dot-paths of every fallback dictionary, relative to `Prefix`. */
type FallbackScopedDotPaths<
  Prefix extends string,
  Namespace = FallbackNamespaceKeys,
> = Namespace extends DictionaryKeys
  ? ScopedDotPaths<Namespace, Prefix>
  : never;

/** The fallback dictionaries holding the dot-path `P`. */
type FallbackNamespaceHolding<
  P,
  Namespace = FallbackNamespaceKeys,
> = Namespace extends DictionaryKeys
  ? P extends TranslatablePaths<Namespace>
    ? Namespace
    : never
  : never;

/**
 * The dictionary serving dot-path `P` for a `t()` bound to `N`: `N` when it
 * declares the path, otherwise the fallback dictionary that does.
 */
export type ResolvedNamespace<N extends DictionaryKeys, P> =
  P extends TranslatablePaths<N> ? N : FallbackNamespaceHolding<P>;

/**
 * The dot-paths a `t()` bound to `N` accepts: its own, then the fallback
 * dictionaries' ones.
 */
export type TranslationKey<N extends DictionaryKeys> =
  | TranslatablePaths<N>
  | FallbackDotPaths;

/**
 * The interpreter-resolved content type at dot-path `P` of dictionary `N` —
 * the same type strength as the base `useIntlayer` hook.
 */
export type ContentAtPath<N extends DictionaryKeys, P> = GetNestingResult<N, P>;

/**
 * A content subtree as `returnObjects: true` returns it: a message with
 * values, plural or gender forms (a function in Intlayer content) is already
 * resolved to its string.
 */
export type TranslatedSubtree<Content> = Content extends (
  ...args: never[]
) => unknown
  ? string
  : Content extends string | number | boolean | null | undefined
    ? Content
    : { [Name in keyof Content]: TranslatedSubtree<Content[Name]> };

/**
 * The value returned by `t()` for key `P` of dictionary `N`: string literals
 * declared in the dictionary keep their literal type (matching the strength of
 * `useIntlayer`), every other node, and a plural base key, resolves to
 * `string` at runtime.
 */
export type TranslatedValue<N extends DictionaryKeys, P> =
  P extends ValidDotPathsFor<N>
    ? ContentAtPath<N, P> extends string
      ? ContentAtPath<N, P>
      : string
    : string;

/**
 * The dot-paths of dictionary `N` relative to the key prefix `Prefix`
 * (`getFixedT(null, 'about', 'counter')` → paths under `about.counter`).
 */
export type ScopedDotPaths<N extends DictionaryKeys, Prefix extends string> =
  TranslatablePaths<N> extends infer AllPaths
    ? AllPaths extends `${Prefix}.${infer RelativePath}`
      ? RelativePath
      : never
    : never;

/**
 * Fully-typed i18next `t()` bound to the dictionary namespace `N`.
 *
 * Keys are validated against the dictionary's dot-paths, plus the declared
 * fallback dictionaries' ones ({@link FallbackNamespaceKeys}); the return type
 * is resolved from the content at that path. With `returnObjects: true` the
 * translated subtree is returned instead of a string.
 */
export type TypedTFunction<N extends DictionaryKeys> = {
  /** Returns the translated subtree at `key` (i18next `returnObjects`). */
  <P extends TranslationKey<N>>(
    key: P | P[],
    options: TOptions & { returnObjects: true }
  ): TranslatedSubtree<
    ContentAtPath<ResolvedNamespace<N, P> & DictionaryKeys, P>
  >;
  /** Translate a key, with optional default value and interpolation options. */
  <P extends TranslationKey<N>>(
    key: P | P[],
    optionsOrDefaultValue?: TOptions | string,
    extraOptions?: TOptions
  ): TranslatedValue<ResolvedNamespace<N, P> & DictionaryKeys, P>;
};

/**
 * Fully-typed i18next `t()` bound to the dictionary namespace `N` and the key
 * prefix `Prefix`: keys are relative dot-paths under the prefix (in `N` or a
 * declared fallback dictionary), and return types are resolved against the
 * absolute path in the dictionary serving it.
 */
export type ScopedTFunction<N extends DictionaryKeys, Prefix extends string> = {
  /** Returns the translated subtree at `key` (i18next `returnObjects`). */
  <P extends ScopedDotPaths<N, Prefix> | FallbackScopedDotPaths<Prefix>>(
    key: P | P[],
    options: TOptions & { returnObjects: true }
  ): TranslatedSubtree<
    ContentAtPath<
      ResolvedNamespace<N, `${Prefix}.${P}`> & DictionaryKeys,
      `${Prefix}.${P}`
    >
  >;
  /** Translate a scoped key, with optional default value and options. */
  <P extends ScopedDotPaths<N, Prefix> | FallbackScopedDotPaths<Prefix>>(
    key: P | P[],
    optionsOrDefaultValue?: TOptions | string,
    extraOptions?: TOptions
  ): TranslatedValue<
    ResolvedNamespace<N, `${Prefix}.${P}`> & DictionaryKeys,
    `${Prefix}.${P}`
  >;
};

/**
 * Typed variant of i18next's `getFixedT`, scoped to an intlayer dictionary
 * namespace. With a `keyPrefix`, keys become relative dot-paths under it.
 */
export type TypedGetFixedT = {
  <N extends DictionaryKeys, Prefix extends string>(
    lng: string | readonly string[] | null,
    ns: N | null | undefined,
    keyPrefix: Prefix
  ): ScopedTFunction<N, Prefix>;
  <N extends DictionaryKeys>(
    lng: string | readonly string[] | null,
    ns?: N | null
  ): TypedTFunction<N>;
};
