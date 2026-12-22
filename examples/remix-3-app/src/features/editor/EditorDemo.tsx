import { useIntlayer } from 'remix-intlayer';
import { type Handle, unsafeHTML } from 'remix/component';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { SetupSteps } from '../../components/ui/SetupSteps';
import { EditorStatus } from './public/EditorStatus';

/** What intlayer.config.ts needs for the visual editor. */
const EDITOR_CONFIG_SNIPPET = `auth: { applicationURL: 'http://localhost:4207' },
editor: {
  enabled: true,
  url: 'http://localhost:8000',
},`;

/** Explains how to open the app in the visual editor, and its limit here. */
export const EditorDemo = (_handle: Handle) => () => {
  const content = useIntlayer('editor-card');

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-3">
        <EditorStatus
          insideLabel={content.inEditor}
          outsideLabel={content.outsideEditor}
        />
        <Notice tone="warning">{content.unsupported}</Notice>
        <div class="rounded-xl border border-dashed border-border p-6">
          <div class="text-xl font-medium">{content.sample.title}</div>
          <div
            class="prose-content mt-2 text-neutral"
            innerHTML={unsafeHTML(content.sample.body.value)}
          />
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
              code: "intlayer-editor start --with 'bun run dev'",
              language: 'shellscript',
            },
            { id: 'open', label: content.setup.open },
          ]}
        />
      </Panel>
    </div>
  );
};
