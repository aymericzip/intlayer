import { codeBlock, getLanguageFromFileName } from './codeBlock';
import { defineAction } from './dom';
import { html, type SafeHtml } from './html';
import { checkIcon, copyIcon } from './icons';
import { getSelectedTab, tabPanel, tabSwitch } from './tabs';

/** A source file shown in the code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, imported with `?raw`. */
  code: string;
};

const COPY_FEEDBACK_DURATION = 1500;

/** Copies the code of the visible file of the viewer. */
const COPY_ACTION = defineAction('code-viewer:copy', async (button) => {
  const viewer = button.closest<HTMLElement>('[data-code-viewer]');
  const visibleBlock = viewer
    ?.querySelector<HTMLElement>(
      '[data-tab-panel]:not([hidden]) [data-code-line]'
    )
    ?.closest('pre');

  if (!visibleBlock) return;

  const code = [...visibleBlock.querySelectorAll('[data-code-line]')]
    .map((line) => line.textContent ?? '')
    .join('\n');

  await navigator.clipboard.writeText(code);
  button.innerHTML = checkIcon().__html;
  setTimeout(() => {
    button.innerHTML = copyIcon().__html;
  }, COPY_FEEDBACK_DURATION);
});

/** Tabs of source files with a copy button. Every file stays in the HTML. */
export const codeViewer = (
  viewerId: string,
  sources: readonly SourceFile[]
): SafeHtml => {
  const tabGroup = `${viewerId}-files`;
  const activeName = getSelectedTab(
    tabGroup,
    sources.map((source) => source.name),
    sources[0]?.name ?? ''
  );

  return html`<div
    data-code-viewer
    class="overflow-hidden rounded-xl border border-border bg-card"
  >
    <div
      class="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5"
    >
      ${tabSwitch({
        tabGroup,
        label: 'Files',
        options: sources.map((source) => ({
          value: source.name,
          label: source.name,
        })),
        defaultValue: activeName,
        appearance: 'bare',
        className: 'shrink-0 font-mono',
      })}
      <button
        type="button"
        data-click="${COPY_ACTION}"
        aria-label="Copy"
        class="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground"
      >
        ${copyIcon()}
      </button>
    </div>
    ${sources.map((source) =>
      tabPanel({
        tabGroup,
        value: source.name,
        isActive: source.name === activeName,
        content: codeBlock({
          code: source.code.trimEnd(),
          language: getLanguageFromFileName(source.name),
          hasHangingIndent: false,
          className: 'max-h-128 overflow-auto p-4 leading-5',
        }),
      })
    )}
  </div>`;
};
