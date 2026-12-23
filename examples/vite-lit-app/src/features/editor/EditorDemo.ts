import { html, isServer, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { customElement } from 'lit/decorators.js';
import { panel } from '../../components/ui/Panel';
import { setupSteps } from '../../components/ui/SetupSteps';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { statusDot } from '../../components/ui/StatusDot';

/** What intlayer.config.ts needs for the visual editor. */
const EDITOR_CONFIG_SNIPPET = `auth: { applicationURL: 'http://localhost:5173' },
editor: {
  enabled: true,
  url: 'http://localhost:8000',
},`;

/** The editor shows the app in an iframe: never the case on the server. */
const readIsInsideEditor = (): boolean =>
  !isServer && window.self !== window.top;

/** Explains how to open the app in the visual editor. */
@customElement('editor-demo')
export class EditorDemo extends ShowcaseElement {
  private readonly content = useIntlayer('editor-card').observe(this);

  protected override render(): TemplateResult {
    const { content } = this;
    const isInsideEditor = readIsInsideEditor();

    return html`<div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-2 text-sm">
          ${statusDot(isInsideEditor)}
          ${isInsideEditor ? content.inEditor : content.outsideEditor}
        </div>
        <div class="rounded-xl border border-dashed border-border p-6">
          <div class="text-xl font-medium">${content.sample.title}</div>
          <div class="prose-content mt-2 text-neutral">
            ${content.sample.body}
          </div>
        </div>
      </div>

      ${panel(
        { title: content.setup.title },
        setupSteps([
          {
            id: 'install',
            label: content.setup.install,
            code: 'bun add -d intlayer-editor',
            language: 'shellscript',
          },
          {
            id: 'configure',
            label: content.setup.configure,
            code: EDITOR_CONFIG_SNIPPET,
            language: 'typescript',
          },
          {
            id: 'start',
            label: content.setup.start,
            code: "intlayer-editor start --with 'vite dev'",
            language: 'shellscript',
          },
          { id: 'open', label: content.setup.open },
        ])
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'editor-demo': EditorDemo;
  }
}
