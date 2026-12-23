import { getHTML } from '@intlayer/core/interpreter';
import DOMPurify from 'dompurify';

type TagProps = { children?: string[]; plan?: string; href?: string };

/** Renders one tag of an HTML node to a string. */
type TagRenderer = (props: TagProps) => string;

const tag =
  (name: string, className?: string): TagRenderer =>
  ({ children = [] }) =>
    `<${name}${className ? ` class="${className}"` : ''}>${children.join('')}</${name}>`;

const standardTags: Record<string, TagRenderer> = {
  p: tag('p'),
  strong: tag('strong'),
  em: tag('em'),
  h3: tag('h3'),
  ul: tag('ul'),
  li: tag('li'),
  a: ({ href, children = [] }) => `<a href="${href}">${children.join('')}</a>`,
};

/** Custom tags declared in the content file, given by the provider. */
export const customTags: Record<string, TagRenderer> = {
  Badge: tag(
    'span',
    'mx-0.5 rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-xs text-accent'
  ),
  PlanLink: ({ plan, children = [] }) =>
    `<a href="#plan-${plan}" class="font-medium text-accent underline decoration-dashed underline-offset-4">${children.join('')} →</a>`,
};

/** Overrides of `notice.use()`, merged over the tags of the provider. */
export const localTags: Record<string, TagRenderer> = {
  strong: tag('strong', 'rounded bg-warning/30 px-1'),
  Badge: tag(
    'span',
    'mx-0.5 rounded-md border border-border px-1.5 font-mono text-xs text-neutral'
  ),
};

/** Renders an HTML node with the standard tags, the provider's tags and the `use()` overrides. */
export const createRenderer =
  (tags: Record<string, TagRenderer> = {}) =>
  (source: string, options?: { components?: Record<string, TagRenderer> }) => {
    const result: unknown = getHTML(
      source,
      { ...standardTags, ...tags, ...options?.components },
      { decodeEntities: false }
    );
    const html = Array.isArray(result) ? result.join('') : String(result);

    return typeof window === 'undefined' ? html : DOMPurify.sanitize(html);
  };
