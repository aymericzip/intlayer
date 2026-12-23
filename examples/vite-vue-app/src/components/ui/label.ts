import { type Component, type FunctionalComponent, h } from 'vue';

/**
 * Text given to a UI component: a plain string (`'draft'`) or a content node
 * (`content.modes.auto.label`). A node renders as a component, as
 * `<content.title />` does in a template, so the visual editor can select it.
 */
export type Label = string | Component;

/** Renders a `Label`: a string as text, a content node as its component. */
export const LabelText: FunctionalComponent<{ label: Label }> = ({ label }) =>
  typeof label === 'string' ? label : h(label);
