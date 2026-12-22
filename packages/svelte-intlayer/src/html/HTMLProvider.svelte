<script lang="ts">
import { getHTML } from '@intlayer/core/interpreter';
import type { Snippet } from 'svelte';
import { type HTMLContextValue, setHTMLContext } from './context';
import type { HTMLComponents } from './types';

type RenderHTMLOverrides = Parameters<HTMLContextValue['renderHTML']>[1];

type HTMLProviderProps = {
  /** Component overrides for the HTML tags, applied to every render below. */
  components?: HTMLComponents<'permissive', {}>;
  /**
   * Replaces the built-in renderer. A method, so renderers typing the
   * overrides more narrowly are still accepted.
   */
  renderHTML?(html: string, overrides?: RenderHTMLOverrides): string;
  children?: Snippet;
};

const {
  components = {},
  renderHTML: customRenderHTML,
  children,
}: HTMLProviderProps = $props();

/** Reads the props on every call, so renders follow prop changes. */
const internalRenderHTML = (html: string, overrides?: RenderHTMLOverrides) => {
  if (typeof customRenderHTML === 'function') {
    return customRenderHTML(html, overrides);
  }

  // Accepts `{ components }` as well as the components themselves
  const overrideComponents =
    overrides && 'components' in overrides
      ? overrides.components
      : (overrides as HTMLComponents<'permissive', {}> | undefined);

  const mergedComponents = {
    ...components,
    ...(overrideComponents ?? {}),
  } as Parameters<typeof getHTML>[1];

  return getHTML(html, mergedComponents, { decodeEntities: false }) as string;
};

setHTMLContext({ renderHTML: internalRenderHTML });
</script>

{@render children?.()}
