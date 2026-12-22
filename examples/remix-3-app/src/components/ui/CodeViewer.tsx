import type { Handle } from 'remix/component';
import type { SourceFile } from '../../utils/readSource';
import { CodeBlock } from './CodeBlock';
import { getLanguageFromFileName } from './public/codeLines';
import { CopyButton } from './public/CopyButton';
import { TabControl } from './public/TabControl';
import { TabPanel } from './TabPanel';

type CodeViewerProps = {
  /** Unique on the page: prefixes the ids of the file panels. */
  id: string;
  sources: readonly SourceFile[];
  copyLabel: string;
  filesLabel: string;
};

/**
 * Tabs of source files with a copy button. Every file stays in the HTML; the
 * long files are highlighted in the browser, once visible.
 */
export const CodeViewer = (handle: Handle<CodeViewerProps>) => () => {
  const { id, sources, copyLabel, filesLabel } = handle.props;
  const panelIdPrefix = `${id}-file`;
  const fileNames = sources.map((source) => source.name);

  return (
    <div class="overflow-hidden rounded-xl border border-border bg-card">
      <div class="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5">
        <TabControl
          label={filesLabel}
          panelIdPrefix={panelIdPrefix}
          defaultValue={fileNames[0] ?? ''}
          options={fileNames.map((fileName) => ({
            value: fileName,
            label: fileName,
          }))}
          class="shrink-0 border-0 bg-transparent p-0 font-mono"
        />
        <CopyButton
          label={copyLabel}
          panelIdPrefix={panelIdPrefix}
          fileNames={fileNames}
        />
      </div>
      {sources.map((source, sourceIndex) => (
        <TabPanel
          key={source.name}
          panelIdPrefix={panelIdPrefix}
          value={source.name}
          isActive={sourceIndex === 0}
        >
          <CodeBlock
            code={source.code.trimEnd()}
            language={getLanguageFromFileName(source.name)}
            hasHangingIndent={false}
            isHighlightedInBrowser
            class="max-h-128 overflow-auto p-4 leading-5"
          />
        </TabPanel>
      ))}
    </div>
  );
};
