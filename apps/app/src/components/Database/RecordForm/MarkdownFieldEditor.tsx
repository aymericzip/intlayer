import '@intlayer/design-system/markdown-editor.css';
import { MarkdownField } from '@intlayer/design-system/markdown-field';
import type { FC } from 'react';

type MarkdownFieldEditorProps = {
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  label?: string;
};

/**
 * Markdown editor of a `format: 'markdown'` field, with the same Edit / Raw /
 * Preview modes as the dictionary editor. Loaded on demand: most tables have
 * no markdown field, and the editor is heavy.
 */
const MarkdownFieldEditor: FC<MarkdownFieldEditorProps> = ({
  value,
  onChange,
  editable,
  label,
}) => (
  <MarkdownField
    value={value}
    onChange={onChange}
    editable={editable}
    enableAI={false}
    ariaLabel={label}
    className="rounded-lg border border-neutral/20 p-2"
  />
);

export default MarkdownFieldEditor;
