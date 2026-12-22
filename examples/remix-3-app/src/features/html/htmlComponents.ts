import type {
  HTMLComponents,
  RenderHTMLFunction,
  RenderHTMLOptions,
} from 'remix-intlayer/html';

/** A remix-intlayer component: the tag's attributes and inner HTML in, HTML out. */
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

/** A PascalCase tag and its content: `<PlanLink plan="pro">upgrade</PlanLink>`. */
const CUSTOM_TAG_PATTERN =
  /<([A-Z][A-Za-z0-9]*)((?:\s+[\w-]+="[^"]*")*)\s*>([\s\S]*?)<\/\1>/g;
const ATTRIBUTE_PATTERN = /([\w-]+)="([^"]*)"/g;

/** `renderHTML` receives either the components or `{ components }`. */
const toComponents = (
  overrides?: HTMLComponents<'permissive', {}> | RenderHTMLOptions
): Record<string, HtmlComponent | undefined> =>
  ((overrides && 'components' in overrides
    ? overrides.components
    : overrides) ?? {}) as Record<string, HtmlComponent | undefined>;

/**
 * Renders the PascalCase tags of an HTML string with the given components,
 * their attributes as props. A tag without a component keeps its content.
 * Standard tags are kept as they are.
 *
 * Passed to `installIntlayerHTML({ renderHTML })`: the default renderer of
 * remix-intlayer returns the HTML unchanged.
 */
export const renderCustomTags: RenderHTMLFunction = (source, overrides) => {
  const components = toComponents(overrides);

  return source.replace(
    CUSTOM_TAG_PATTERN,
    (_match, tagName: string, attributes: string, children: string) => {
      const renderedChildren = renderCustomTags(children, overrides);
      const component = components[tagName];

      if (!component) return renderedChildren;

      const props = Object.fromEntries(
        [...attributes.matchAll(ATTRIBUTE_PATTERN)].map(([, name, value]) => [
          name,
          value,
        ])
      );

      return component({ ...props, children: renderedChildren });
    }
  );
};
