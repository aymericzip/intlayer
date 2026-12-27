import { ChevronsUpDown } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import {
  type BlogPost,
  type EditablePostField,
  getPostValue,
  isTranslatableField,
  POST_AUTHORS,
  type SampleLocale,
} from './blogPosts';

/** Longest value of each text field, the title one coming from the schema. */
const MAX_LENGTHS = { title: 120, content: 200 } as const;

// Phones zoom on a focused field whose text is under 16px
const EDITOR_CLASS_NAME =
  'absolute inset-0 size-full truncate bg-transparent px-3 text-start outline-none select-text hover:bg-text/5 focus:ring-2 focus:ring-text/60 focus:ring-inset max-md:focus:text-base md:px-4 rtl:text-right';

const MONO_CLASS_NAME = 'font-mono text-xs text-muted-foreground tabular-nums';

type CellEditorProps = {
  post: BlogPost;
  field: EditablePostField;
  locale: SampleLocale;
  onChange: (value: string) => void;
};

/** Field filling its cell, with the control that suits its type. */
export const CellEditor: FC<CellEditorProps> = ({
  post,
  field,
  locale,
  onChange,
}) => {
  const value = getPostValue(post, field, locale);
  const label = `${field}: ${post.slug}`;

  if (isTranslatableField(field)) {
    return (
      <input
        // Fades in with the language, not with each letter
        key={locale}
        aria-label={label}
        lang={locale}
        dir="auto"
        value={value}
        maxLength={MAX_LENGTHS[field]}
        onChange={({ target }) => onChange(target.value)}
        className={cn(
          EDITOR_CLASS_NAME,
          'animate-in fade-in duration-500 motion-reduce:animate-none',
          field === 'title' ? 'font-medium text-foreground' : MONO_CLASS_NAME
        )}
      />
    );
  }

  if (field === 'authorId') {
    return (
      <>
        <select
          aria-label={label}
          value={value}
          onChange={({ target }) => onChange(target.value)}
          className={cn(
            EDITOR_CLASS_NAME,
            'cursor-pointer appearance-none text-foreground'
          )}
        >
          {POST_AUTHORS.map((author) => (
            <option key={author}>{author}</option>
          ))}
        </select>
        <ChevronsUpDown
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-3 my-auto size-3 text-muted-foreground md:end-4"
        />
      </>
    );
  }

  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      // A date being typed is empty until it is complete
      onChange={({ target }) => target.value && onChange(target.value)}
      className={cn(EDITOR_CLASS_NAME, MONO_CLASS_NAME)}
    />
  );
};
