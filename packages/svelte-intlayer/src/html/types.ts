import type { HTMLTagsType } from '@intlayer/core/transpiler';
import type { Component } from 'svelte';

/**
 * Helper to extract specific props from the configuration value.
 */
type PropsFromConfig<Value> = Value extends true
  ? {}
  : Value extends object
    ? Value
    : {};

/**
 * Common props for all elements
 */
type ElementProps = Record<string, any>;

/**
 * Renders one tag to an HTML string. The Markdown and HTML renderers build
 * the strings given to `{@html}`, so they call each override with the tag
 * props and the rendered children.
 */
type StringComponentType<P> = (props: P & { children: string[] }) => string;

/**
 * A tag override: a string render function. Svelte components stay accepted
 * by the type for backward compatibility.
 */
type SvelteComponentType<P extends ElementProps> =
  | Component<P>
  | StringComponentType<P>;

/**
 * Helper: Defines the mapping for the explicitly listed keys in T.
 * Handles whether they are Required or Optional.
 */
type DefinedComponents<T, IsRequired extends boolean> = IsRequired extends true
  ? {
      // Required Case
      [K in keyof T]: SvelteComponentType<ElementProps & PropsFromConfig<T[K]>>;
    }
  : {
      // Optional Case
      [K in keyof T]?: SvelteComponentType<
        ElementProps & PropsFromConfig<T[K]>
      >;
    };

/**
 * Helper: Defines the standard HTML tags NOT listed in T.
 * These are always optional when included.
 */
type RestHTMLComponents<T> = {
  [
    K in Exclude<keyof HTMLTagsType, keyof T>
  ]?: SvelteComponentType<ElementProps>;
};

/**
 * The supported modes for the HTMLComponents type.
 */
export type HTMLComponentMode =
  | 'permissive' // T is optional, HTML is optional, unknown strings allowed
  | 'optional' // T is optional, HTML is optional (Default)
  | 'inclusive' // T is required, HTML is optional
  | 'strict'; // T is required, HTML is forbidden

/**
 * The main component definition with Mode support.
 */
export type HTMLComponents<
  Mode extends HTMLComponentMode = 'optional',
  T = {},
> = Mode extends 'strict'
  ? // Strict: Only keys in T are allowed, and they are required.
    DefinedComponents<T, true>
  : Mode extends 'inclusive'
    ? // Inclusive: Keys in T are required. Rest of HTML is optional.
      DefinedComponents<T, true> & RestHTMLComponents<T>
    : Mode extends 'permissive'
      ? // Permissive: Keys in T optional. Rest of HTML optional. Any other string allowed.
        DefinedComponents<T, false> &
          RestHTMLComponents<T> & {
            [key: string]: SvelteComponentType<ElementProps>;
          }
      : // Optional (Default): Keys in T optional. Rest of HTML optional.
        DefinedComponents<T, false> & RestHTMLComponents<T>;
