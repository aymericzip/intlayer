import { useIntlayer } from 'solid-intlayer';
import { type Component } from 'solid-js';
import { Panel } from '../../components/ui/Panel';
import { SetupSteps } from '../../components/ui/SetupSteps';
import { StatusDot } from '../../components/ui/StatusDot';
import { useBrowserValue } from '../../components/ui/useBrowserValue';

/** What intlayer.config.ts needs for the visual editor. */
const EDITOR_CONFIG_SNIPPET = `auth: { applicationURL: 'http://localhost:3000' },
editor: {
  enabled: true,
  url: 'http://localhost:8000',
},`;

/** The editor shows the app in an iframe. */
const readIsInsideEditor = (): boolean => window.self !== window.top;

/** Explains how to open the app in the visual editor. */
export const EditorDemo: Component = () => {
  const content = useIntlayer('editor-card');
  const isInsideEditor = useBrowserValue(readIsInsideEditor, false);

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-2 text-sm">
          <StatusDot isActive={isInsideEditor()} />
          {isInsideEditor() ? content.inEditor : content.outsideEditor}
        </div>
        <div class="rounded-xl border border-dashed border-border p-6">
          <div class="text-xl font-medium">{content.sample.title}</div>
          <div class="prose-content mt-2 text-neutral">
            {content.sample.body}
          </div>
        </div>
      </div>

      <Panel title={content.setup.title}>
        <SetupSteps
          steps={[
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
              code: "intlayer-editor start --with 'vite dev --port 3000'",
              language: 'shellscript',
            },
            { id: 'open', label: content.setup.open },
          ]}
        />
      </Panel>
    </div>
  );
};
