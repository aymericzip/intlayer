import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { useIntlayer } from 'angular-intlayer';
import { useTrustedHTML } from 'angular-intlayer/markdown';
import { injectBrowserValue } from '../../components/ui/browserValue';
import { Panel } from '../../components/ui/panel';
import { SetupSteps } from '../../components/ui/setupSteps';

/** What intlayer.config.ts needs for the visual editor. */
const EDITOR_CONFIG_SNIPPET = `auth: { applicationURL: 'http://localhost:4200' },
editor: {
  enabled: true,
  url: 'http://localhost:8000',
},`;

/** The editor shows the app in an iframe. */
const readIsInsideEditor = (): boolean => window.self !== window.top;

/** Explains how to open the app in the visual editor. */
@Component({
  selector: 'app-editor-demo',
  imports: [Panel, SetupSteps],
  template: `
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-2 text-sm">
        <span
          aria-hidden="true"
          class="inline-block size-2 shrink-0 rounded-full"
          [class]="isInsideEditor() ? 'bg-success' : 'bg-neutral/50'"
        ></span>
        {{ isInsideEditor() ? content().inEditor : content().outsideEditor }}
      </div>
      <div class="rounded-xl border border-dashed border-border p-6">
        <div class="text-xl font-medium">{{ content().sample.title }}</div>
        <div
          class="prose-content mt-2 text-neutral"
          [innerHTML]="renderHTML(content().sample.body)"
        ></div>
      </div>
    </div>

    <app-panel [heading]="content().setup.title">
      <app-setup-steps [steps]="setupSteps()" />
    </app-panel>
  `,
  host: { class: 'grid gap-4 lg:grid-cols-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorDemo {
  /** Renders the Markdown nodes of our dictionaries with their components. */
  protected readonly renderHTML = useTrustedHTML();

  protected readonly content = useIntlayer('editor-card');
  protected readonly isInsideEditor = injectBrowserValue(
    readIsInsideEditor,
    false
  );

  protected readonly setupSteps = computed(() => {
    const { setup } = this.content();

    return [
      {
        id: 'install',
        label: setup.install,
        code: 'bun add -d intlayer-editor',
        language: 'shellscript' as const,
      },
      {
        id: 'configure',
        label: setup.configure,
        code: EDITOR_CONFIG_SNIPPET,
        language: 'typescript' as const,
      },
      {
        id: 'start',
        label: setup.start,
        code: "intlayer-editor start --with 'ng serve'",
        language: 'shellscript' as const,
      },
      { id: 'open', label: setup.open },
    ];
  });
}
