import { type FunctionalComponent, h } from 'vue';
import Icon from '../ui/Icon.vue';

/**
 * A component authors can write in Markdown content, as an MDX tag
 * (`<Callout>…</Callout>`). The Markdown renderer gives it its content in the
 * default slot, like any Vue component.
 */
export const Callout: FunctionalComponent = (_props, { slots }) =>
  h(
    'div',
    {
      class:
        'my-3 flex gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm',
    },
    [
      h(Icon, { name: 'InfoIcon', class: 'mt-0.5 shrink-0 text-accent' }),
      h('div', slots.default?.()),
    ]
  );
