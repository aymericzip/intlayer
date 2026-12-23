import { getIntlayer } from 'intlayer';
import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { compileMarkdown } from 'vanilla-intlayer/markdown';
import { Callout } from '../../components/markdown/callout';
import { codeBlock } from '../../components/ui/codeBlock';
import {
  codeEditor,
  updateCodeEditorLayer,
} from '../../components/ui/codeEditor';
import { defineAction, defineRegion } from '../../components/ui/dom';
import {
  type HtmlValue,
  html,
  type SafeHtml,
  unsafeHtml,
} from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import { getSelectedTab, tabPanel, tabSwitch } from '../../components/ui/tabs';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer', 'metadata'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

const TAB_GROUP = 'markdown-mode';

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: 'element.innerHTML = content.article.value;',
  use: 'element.innerHTML = content.article.use({ h2, blockquote, Callout });',
  raw: "import { getIntlayer } from 'intlayer';\n\ngetIntlayer('markdown-card', locale).article.markdown",
  renderer:
    'element.innerHTML = compileMarkdown(markdown, {\n  components: { Callout },\n});',
  metadata: 'content.article.metadata.title',
};

/**
 * Components of `.use()`: functions that return HTML. `children` is the HTML
 * the compiler rendered inside the tag.
 */
const articleComponents = {
  h2: ({ children }: { children?: string }) =>
    `<h2 class="mb-2 font-mono text-lg text-accent">${children}</h2>`,
  blockquote: ({ children }: { children?: string }) =>
    `<blockquote class="my-3 rounded-lg bg-foreground px-4 py-3 text-background">${children}</blockquote>`,
  Callout,
};

/** Markdown typed in the editor; the sample of the locale until then. */
let editedMarkdown: string | undefined;

const readEditedMarkdown = (): string =>
  editedMarkdown ?? useIntlayer('markdown-card').rendererSample.value;

/** Output of the editor, rendered again on each keystroke. */
const rendererOutputRegion = defineRegion('markdown-renderer-output', () =>
  unsafeHtml(compileMarkdown(readEditedMarkdown(), { components: { Callout } }))
);

const EDIT_ACTION = defineAction('markdown:edit', (textarea) => {
  editedMarkdown = (textarea as HTMLTextAreaElement).value;
  updateCodeEditorLayer(textarea as HTMLTextAreaElement);
  rendererOutputRegion.refresh();
});

/** The same Markdown node, rendered in one mode. */
const renderOutput = (renderingMode: RenderingMode): HtmlValue => {
  const content = useIntlayer('markdown-card');
  const { locale } = useLocale();
  const article = content.article;

  switch (renderingMode) {
    case 'auto':
      // The rendered HTML, editable inside the visual editor
      return article;
    case 'use':
      // `.use()` returns the HTML string
      return unsafeHtml(article.use(articleComponents));
    case 'raw':
      // The node as declared: `markdown` is its source
      return codeBlock({
        code: getIntlayer('markdown-card', locale).article.markdown,
        language: 'markdown',
        className: 'overflow-x-auto leading-relaxed whitespace-pre-wrap',
      });
    case 'renderer':
      return html`<div class="grid gap-4 md:grid-cols-2">
        ${codeEditor({
          value: readEditedMarkdown(),
          language: 'markdown',
          label: content.modes.renderer.label.value,
          inputAction: EDIT_ACTION,
        })}
        ${rendererOutputRegion.render()}
      </div>`;
    case 'metadata':
      return html`<dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        ${Object.entries(article.metadata).map(
          ([field, value]) =>
            html`<div class="contents">
              <dt class="font-mono text-xs text-neutral">metadata.${field}</dt>
              <dd>${String(value)}</dd>
            </div>`
        )}
      </dl>`;
  }
};

/** Renders the same Markdown node in every mode. Every mode is in the HTML. */
export const renderMarkdownDemo = (): SafeHtml => {
  const content = useIntlayer('markdown-card');
  const mode = getSelectedTab(TAB_GROUP, RENDERING_MODES, 'auto');
  const modeLabels: Record<RenderingMode, HtmlValue> = {
    auto: content.modes.auto.label,
    use: content.modes.use.label,
    raw: content.modes.raw.label,
    renderer: content.modes.renderer.label,
    metadata: content.modes.metadata.label,
  };
  const modeDescriptions: Record<RenderingMode, HtmlValue> = {
    auto: content.modes.auto.description,
    use: content.modes.use.description,
    raw: content.modes.raw.description,
    renderer: content.modes.renderer.description,
    metadata: content.modes.metadata.description,
  };

  return html`<div class="flex flex-col gap-4">
    ${tabSwitch({
      tabGroup: TAB_GROUP,
      label: content.modeLabel.value,
      defaultValue: 'auto',
      options: RENDERING_MODES.map((renderingMode) => ({
        value: renderingMode,
        label: modeLabels[renderingMode],
      })),
    })}
    ${RENDERING_MODES.map((renderingMode) =>
      tabPanel({
        tabGroup: TAB_GROUP,
        value: renderingMode,
        isActive: renderingMode === mode,
        className: 'flex flex-col gap-4',
        content: html`<p class="text-sm leading-relaxed text-neutral">
            ${modeDescriptions[renderingMode]}
          </p>
          ${codeBlock({
            code: MODE_SNIPPETS[renderingMode],
            className:
              'overflow-x-auto rounded-xl border border-border bg-background px-4 py-3',
          })}
          ${panel({ className: 'prose-content', content: renderOutput(renderingMode) })}`,
      })
    )}
  </div>`;
};
