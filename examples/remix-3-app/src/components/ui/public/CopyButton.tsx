import { clientEntry, type Handle, on } from 'remix/component';
import { CheckIcon, CopyIcon } from './icons';
import { getTabPanelId } from './TabControl';

type CopyButtonProps = {
  label: string;
  /** Prefix of the file panels: the visible one is copied. */
  panelIdPrefix: string;
  fileNames: readonly string[];
};

const COPY_FEEDBACK_DURATION = 1500;

/** Text of the code block of a panel: one block span per line. */
const readPanelCode = (panel: HTMLElement): string =>
  [...(panel.querySelector('code')?.children ?? [])]
    .map((line) => line.textContent ?? '')
    .join('\n');

/** Copies the file of the visible panel, read from the server-rendered DOM. */
export const CopyButton = clientEntry(
  import.meta.url,
  function CopyButton(handle: Handle<CopyButtonProps>) {
    let isCopied = false;

    const copyVisibleFile = async () => {
      const visiblePanel = handle.props.fileNames
        .map((fileName) =>
          document.getElementById(
            getTabPanelId(handle.props.panelIdPrefix, fileName)
          )
        )
        .find((panel) => panel && !panel.hidden);

      if (!visiblePanel) return;

      await navigator.clipboard.writeText(readPanelCode(visiblePanel));
      isCopied = true;
      void handle.update();

      setTimeout(() => {
        isCopied = false;
        void handle.update();
      }, COPY_FEEDBACK_DURATION);
    };

    return () => (
      <button
        type="button"
        aria-label={handle.props.label}
        title={handle.props.label}
        mix={on('click', copyVisibleFile)}
        class="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground"
      >
        {isCopied ? <CheckIcon /> : <CopyIcon />}
      </button>
    );
  }
);
