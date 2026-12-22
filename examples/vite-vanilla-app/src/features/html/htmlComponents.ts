/** A vanilla component: the tag's attributes and inner HTML in, HTML out. */
export type HtmlComponent = (props: {
  children?: string;
  [attribute: string]: unknown;
}) => string;

/** A custom tag of the `html()` content. */
export const Badge: HtmlComponent = ({ children }) =>
  `<span class="mx-0.5 rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-xs text-accent">${children ?? ''}</span>`;

/** A link to a plan. Its `plan` prop comes from the HTML attribute. */
export const PlanLink: HtmlComponent = ({ plan, children }) =>
  `<a href="#plan-${String(plan)}" class="font-medium text-accent underline decoration-dashed underline-offset-4">${children ?? ''} →</a>`;
