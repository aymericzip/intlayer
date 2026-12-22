import { type FunctionalComponent, h } from 'vue';

/**
 * Components the HTML content can write as tags. The HTML renderer gives each
 * one the tag's attributes as props and its children in the default slot.
 */

/** A small label, written `<Badge>beta</Badge>` in HTML content. */
export const Badge: FunctionalComponent = (_props, { slots }) =>
  h(
    'span',
    {
      class:
        'mx-0.5 rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-xs text-accent',
    },
    slots.default?.()
  );

/** Renders a link to a plan. Its `plan` prop comes from the HTML attribute. */
export const PlanLink: FunctionalComponent<{ plan?: string }> = (
  { plan },
  { slots }
) =>
  h(
    'a',
    {
      href: `#plan-${plan}`,
      class:
        'font-medium text-accent underline decoration-dashed underline-offset-4',
    },
    [slots.default?.(), ' →']
  );
