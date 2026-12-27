'use client';

import { Button } from '@components/Button';
import { Check, Link2, Trash2 as Trash } from '@components/Icons';
import { cn } from '@utils/cn';
import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getUrlFromString, useToolbarEditor } from '../novel';

/**
 * Bubble-menu selector for adding / editing / removing a link on the current
 * selection.
 *
 * The trigger uses `onMouseDown` + `preventDefault` to keep the editor
 * selection alive. The input inside the panel is allowed to take real focus
 * (the user needs to type a URL) — the editor re-focuses on submit/remove.
 */
export const LinkSelector: FC = () => {
  const { editor } = useToolbarEditor();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const content = useIntlayer('markdown-editor');

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideMouseDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideMouseDown);

    // Programmatically focus the input
    inputRef.current?.focus();

    return () =>
      document.removeEventListener('mousedown', handleOutsideMouseDown);
  }, [isOpen]);

  if (!editor) return null;

  const currentHref = editor.getAttributes('link').href as string | undefined;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          setIsOpen((prev) => !prev);
        }}
        className={cn(
          'flex items-center gap-1 rounded-none px-3 py-2 text-sm whitespace-nowrap hover:bg-accent',
          editor.isActive('link') && 'text-blue-500'
        )}
      >
        <Link2 className="size-4" />
        <span>{content.link.value}</span>
      </button>

      {isOpen && (
        <div className="absolute inset-s-0 top-[calc(100%+0.5rem)] z-50">
          <form
            key={currentHref ?? 'no-link'}
            className="flex w-60 gap-1 rounded-xl border bg-popover p-1 shadow-md [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              const input = event.currentTarget[0] as HTMLInputElement;
              const url = getUrlFromString(input.value);
              if (url) {
                editor.chain().focus().setLink({ href: url }).run();
              }
              setIsOpen(false);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder={content.linkPlaceholder.value}
              className="flex-1 bg-transparent p-1 text-sm outline-none"
              defaultValue={currentHref ?? ''}
            />
            {currentHref ? (
              <Button
                label={content.removeLink.value}
                type="button"
                size="icon-sm"
                roundedSize="sm"
                variant="outline"
                color="error"
                Icon={Trash}
                onClick={() => {
                  editor.chain().focus().unsetLink().run();
                  if (inputRef.current) inputRef.current.value = '';
                  setIsOpen(false);
                }}
              />
            ) : (
              <Button
                label={content.applyLink.value}
                type="submit"
                size="icon-sm"
                roundedSize="sm"
                color="text"
                Icon={Check}
              />
            )}
          </form>
        </div>
      )}
    </div>
  );
};
