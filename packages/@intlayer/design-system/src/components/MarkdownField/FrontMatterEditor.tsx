'use client';

import { MonacoCode } from '@components/IDE/MonacoCode';
import { useTheme } from '@providers/ThemeProvider';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useUncontrolledEditorValue } from './useUncontrolledEditorValue';

export type FrontMatterEditorProps = {
  /** YAML of the front matter, without its `---` delimiters. */
  yaml: string;
  /** Called with the edited YAML. Read-only when omitted. */
  onChange?: (yaml: string) => void;
  /** Changes when the YAML belongs to another document, to reset the editor. */
  editorKey?: string;
};

/** Metadata of a markdown document, shown as YAML in a code editor. */
export const FrontMatterEditor: FC<FrontMatterEditorProps> = ({
  yaml,
  onChange,
  editorKey,
}) => {
  const { frontMatter } = useIntlayer('markdown-field');
  const { resolvedTheme } = useTheme();
  const { revision, trackTypedValue } = useUncontrolledEditorValue(yaml);

  const handleChange = (editedYaml = '') => {
    trackTypedValue(editedYaml);
    onChange?.(editedYaml);
  };

  return (
    <section
      dir="ltr"
      aria-label={frontMatter.value}
      className="mb-2 w-full rounded-xl border border-neutral/20 px-2"
    >
      <MonacoCode
        key={`${editorKey ?? ''}:${revision}`}
        language="yaml"
        isDarkMode={resolvedTheme === 'dark'}
        isReadOnly={!onChange}
        // Floats above the code, over the view mode switch
        showCopyButton={false}
        onChange={handleChange}
      >
        {yaml}
      </MonacoCode>
    </section>
  );
};
