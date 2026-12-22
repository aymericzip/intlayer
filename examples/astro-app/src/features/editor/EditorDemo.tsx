import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { StatusDot } from '../../components/ui/StatusDot';
import { useBrowserValue } from '../../components/ui/useBrowserValue';

/** The editor shows the app in an iframe. */
const readIsInsideEditor = (): boolean => window.self !== window.top;

/**
 * Whether the page runs inside the visual editor, and a sample to select in
 * it. Content rendered by an island can be edited: `IntlayerProvider`
 * connects it to the editor.
 */
const EditorDemoContent: FC = () => {
  const content = useIntlayer('editor-card');
  const isInsideEditor = useBrowserValue(readIsInsideEditor, false);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm">
        <StatusDot isActive={isInsideEditor} />
        {isInsideEditor ? content.inEditor : content.outsideEditor}
      </div>
      <div className="rounded-xl border border-dashed border-border p-6">
        <div className="text-xl font-medium">{content.sample.title}</div>
        <div className="prose-content mt-2 text-neutral">
          {content.sample.body}
        </div>
      </div>
    </div>
  );
};

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const EditorDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <EditorDemoContent />
  </IntlayerIsland>
);
