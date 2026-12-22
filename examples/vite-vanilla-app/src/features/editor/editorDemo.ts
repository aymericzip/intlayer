import { useIntlayer } from 'vanilla-intlayer';
import { isBrowser } from '../../components/ui/dom';
import { html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import { setupSteps } from '../../components/ui/setupSteps';
import { statusDot } from '../../components/ui/statusDot';

/** What intlayer.config.ts needs for the visual editor. */
const EDITOR_CONFIG_SNIPPET = `auth: { applicationURL: 'http://localhost:5173' },
editor: {
  enabled: true,
  url: 'http://localhost:8000',
},`;

/** The editor shows the app in an iframe. */
export const isInsideEditor = (): boolean =>
  isBrowser && window.self !== window.top;

/** Explains how to open the app in the visual editor. */
export const renderEditorDemo = (): SafeHtml => {
  const content = useIntlayer('editor-card');
  const isEditing = isInsideEditor();

  return html`<div class="grid gap-4 lg:grid-cols-2">
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-2 text-sm">
        ${statusDot(isEditing)}
        ${isEditing ? content.inEditor : content.outsideEditor}
      </div>
      <div class="rounded-xl border border-dashed border-border p-6">
        <div class="text-xl font-medium">${content.sample.title}</div>
        <div class="prose-content mt-2 text-neutral">
          ${content.sample.body}
        </div>
      </div>
    </div>

    ${panel({
      title: content.setup.title,
      content: setupSteps([
        {
          label: content.setup.install,
          code: 'bun add -d intlayer-editor',
          language: 'shellscript',
        },
        {
          label: content.setup.configure,
          code: EDITOR_CONFIG_SNIPPET,
          language: 'typescript',
        },
        {
          label: content.setup.start,
          code: "intlayer-editor start --with 'vite dev'",
          language: 'shellscript',
        },
        { label: content.setup.open },
      ]),
    })}
  </div>`;
};
