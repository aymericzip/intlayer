import { nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { until } from 'lit/directives/until.js';

/**
 * Renders the HTML returned by a markdown render function as a Lit value,
 * once it resolves when the function is asynchronous.
 *
 * @param rendered - HTML string, or a promise of it.
 * @returns The Lit value rendering it.
 */
export const renderMarkdownResult = (
  rendered: string | Promise<string>
): unknown =>
  typeof rendered === 'string'
    ? unsafeHTML(rendered)
    : until(
        rendered.then((compiled) => unsafeHTML(compiled)),
        nothing
      );
