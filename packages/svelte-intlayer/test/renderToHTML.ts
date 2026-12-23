import type { Component } from 'svelte';
import { render } from 'svelte/server';

export type RenderableComponent = Component<Record<string, unknown>>;

/**
 * Server-renders a component and strips Svelte's hydration comments. Import it
 * once `registerSvelteLoader('server')` is called.
 */
export const renderToHTML = (
  component: RenderableComponent,
  props: Record<string, unknown> = {}
): string => render(component, { props }).body.replace(/<!--[^>]*-->/g, '');
