import {
  childrenToHtml,
  type HTMLStringComponent,
} from '../../components/html/renderHTMLWithComponents';

const escapeAttribute = (value: unknown): string =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;');

/** `<Badge>` of the HTML content, as markup. */
export const Badge: HTMLStringComponent = ({ children }) =>
  `<span class="mx-0.5 rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-xs text-accent">${childrenToHtml(children)}</span>`;

/** Renders a link to a plan. Its `plan` prop comes from the HTML attribute. */
export const PlanLink: HTMLStringComponent = ({ plan, children }) =>
  `<a href="#plan-${escapeAttribute(plan)}" class="font-medium text-accent underline decoration-dashed underline-offset-4">${childrenToHtml(children)} →</a>`;
