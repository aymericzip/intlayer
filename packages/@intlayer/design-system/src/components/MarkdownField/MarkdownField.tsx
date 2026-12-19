'use client';

import { Loader } from '@components/Loader';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@components/SwitchSelector';
import { AutoSizedTextArea } from '@components/TextArea';
import { cn } from '@utils/cn';
import { type FC, lazy, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  buildFrontMatter,
  getFrontMatterYaml,
  joinFrontMatter,
  splitFrontMatter,
} from './frontMatter';
import { FrontMatterEditor } from './FrontMatterEditor';
import { useUncontrolledEditorValue } from './useUncontrolledEditorValue';

// Lazy so the Tiptap bundle only loads when the editor is shown
const LazyMarkdownEditor = lazy(() =>
  import('@components/MarkdownEditor').then((module) => ({
    default: module.MarkdownEditor,
  }))
);

const LazyMarkdownRenderer = lazy(() =>
  import('@components/MarkDownRender').then((module) => ({
    default: module.MarkdownRenderer,
  }))
);

/** How a markdown value is shown: rich editor, raw text or rendered. */
export type MarkdownViewMode = 'edit' | 'raw' | 'preview';

type MarkdownViewModeSelectorProps = {
  value: MarkdownViewMode;
  onChange: (mode: MarkdownViewMode) => void;
  className?: string;
};

/** Edit / Raw / Preview switch of a markdown value. */
export const MarkdownViewModeSelector: FC<MarkdownViewModeSelectorProps> = ({
  value,
  onChange,
  className,
}) => {
  const { editMode, rawMode, previewMode } = useIntlayer('markdown-field');

  const choices: SwitchSelectorChoices<MarkdownViewMode> = [
    { content: editMode.value, value: 'edit' },
    { content: rawMode.value, value: 'raw' },
    { content: previewMode.value, value: 'preview' },
  ];

  return (
    <SwitchSelector
      choices={choices}
      value={value}
      onChange={onChange}
      color="text"
      size="sm"
      className={className}
    />
  );
};

export type MarkdownModeViewProps = {
  mode: MarkdownViewMode;
  value: string;
  onChange?: (value: string) => void;
  /** False shows the value without letting it change. */
  editable?: boolean;
  /** Changes when the value belongs to another document, to reset the editor. */
  editorKey?: string;
  ariaLabel?: string;
  /** AI commands of the rich editor. */
  enableAI?: boolean;
};

/**
 * Renders a markdown value in the given view mode. Outside the raw mode, a
 * leading front matter block is shown apart, as YAML in a code editor.
 */
export const MarkdownModeView: FC<MarkdownModeViewProps> = ({
  mode,
  value,
  onChange,
  editable = true,
  editorKey,
  ariaLabel,
  enableAI = true,
}) => {
  const { rawMode } = useIntlayer('markdown-field');
  const { frontMatter, body } = splitFrontMatter(value);
  const { revision, trackTypedValue } = useUncontrolledEditorValue(body);

  const handleEditorChange = (markdown: string) => {
    trackTypedValue(markdown);
    onChange?.(joinFrontMatter(frontMatter, markdown));
  };

  const handleFrontMatterChange = (yaml: string) =>
    onChange?.(`${buildFrontMatter(yaml)}${body}`);

  return (
    <Suspense fallback={<Loader />}>
      {frontMatter && mode !== 'raw' && (
        <FrontMatterEditor
          yaml={getFrontMatterYaml(frontMatter)}
          onChange={
            mode === 'edit' && editable ? handleFrontMatterChange : undefined
          }
          editorKey={`${editorKey ?? ''}:${mode}`}
        />
      )}
      {mode === 'edit' && (
        <LazyMarkdownEditor
          key={`${editorKey ?? ''}:${revision}`}
          defaultValue={body}
          onChange={handleEditorChange}
          editable={editable}
          enableAI={enableAI}
        />
      )}
      {mode === 'raw' && (
        <AutoSizedTextArea
          key={editorKey}
          dir="auto"
          value={value}
          readOnly={!editable}
          onChange={(event) => onChange?.(event.currentTarget.value)}
          className="font-mono text-sm"
          aria-label={ariaLabel ?? rawMode.value}
        />
      )}
      {mode === 'preview' && (
        <LazyMarkdownRenderer>{body}</LazyMarkdownRenderer>
      )}
    </Suspense>
  );
};

export type MarkdownFieldProps = Omit<MarkdownModeViewProps, 'mode'> & {
  defaultMode?: MarkdownViewMode;
  className?: string;
};

/**
 * Markdown value with its Edit / Raw / Preview switch, as in the dictionary
 * editor.
 */
export const MarkdownField: FC<MarkdownFieldProps> = ({
  defaultMode = 'edit',
  className,
  ...viewProps
}) => {
  const [mode, setMode] = useState<MarkdownViewMode>(defaultMode);

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <MarkdownViewModeSelector
        value={mode}
        onChange={setMode}
        className="ms-auto"
      />
      <MarkdownModeView mode={mode} {...viewProps} />
    </div>
  );
};
