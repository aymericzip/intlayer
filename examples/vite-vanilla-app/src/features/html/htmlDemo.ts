import { getIntlayer } from 'intlayer';
import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { useHTMLRenderer } from 'vanilla-intlayer/html';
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
import { Badge, type HtmlComponent, PlanLink } from './htmlComponents';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

const TAB_GROUP = 'html-mode';

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: 'element.innerHTML = content.notice.value;',
  use: 'element.innerHTML = content.notice.use({ strong, Badge, PlanLink });',
  raw: "import { getIntlayer } from 'intlayer';\n\ngetIntlayer('html-card', locale).notice.$html",
  renderer:
    'const render = useHTMLRenderer({ components: { Badge, PlanLink } });\nelement.innerHTML = render(source);',
};

/** `.use()` overrides: a highlighted `<strong>` and a quieter badge. */
const Strong: HtmlComponent = ({ children }) =>
  `<strong class="rounded bg-warning/30 px-1">${children ?? ''}</strong>`;

const OutlinedBadge: HtmlComponent = ({ children }) =>
  `<span class="mx-0.5 rounded-md border border-border px-1.5 font-mono text-xs text-neutral">${children ?? ''}</span>`;

const SAMPLE_HTML =
  '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>';

/** HTML typed in the editor. */
let htmlSource = SAMPLE_HTML;

const rendererOutputRegion = defineRegion('html-renderer-output', () =>
  unsafeHtml(useHTMLRenderer({ components: { Badge, PlanLink } })(htmlSource))
);

const EDIT_ACTION = defineAction('html:edit', (textarea) => {
  htmlSource = (textarea as HTMLTextAreaElement).value;
  updateCodeEditorLayer(textarea as HTMLTextAreaElement);
  rendererOutputRegion.refresh();
});

/** The same HTML node, rendered in one mode. */
const renderOutput = (renderingMode: RenderingMode): HtmlValue => {
  const content = useIntlayer('html-card');
  const { locale } = useLocale();
  const notice = content.notice;

  switch (renderingMode) {
    case 'auto':
      // The rendered HTML, editable inside the visual editor
      return notice;
    case 'use':
      // `.use()` returns the HTML string
      return unsafeHtml(
        notice.use({ strong: Strong, Badge: OutlinedBadge, PlanLink })
      );
    case 'raw':
      // The node as declared: `$html` is its source
      return codeBlock({
        code: getIntlayer('html-card', locale).notice.$html,
        language: 'html',
        className: 'overflow-x-auto leading-relaxed whitespace-pre-wrap',
      });
    case 'renderer':
      return html`<div class="grid gap-4 md:grid-cols-2">
        ${codeEditor({
          value: htmlSource,
          language: 'html',
          label: content.modes.renderer.label.value,
          inputAction: EDIT_ACTION,
        })}
        ${rendererOutputRegion.render()}
      </div>`;
  }
};

/** Renders the same HTML node in every mode. Every mode is in the HTML. */
export const renderHtmlDemo = (): SafeHtml => {
  const content = useIntlayer('html-card');
  const mode = getSelectedTab(TAB_GROUP, RENDERING_MODES, 'auto');
  const modeLabels: Record<RenderingMode, HtmlValue> = {
    auto: content.modes.auto.label,
    use: content.modes.use.label,
    raw: content.modes.raw.label,
    renderer: content.modes.renderer.label,
  };
  const modeDescriptions: Record<RenderingMode, HtmlValue> = {
    auto: content.modes.auto.description,
    use: content.modes.use.description,
    raw: content.modes.raw.description,
    renderer: content.modes.renderer.description,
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
