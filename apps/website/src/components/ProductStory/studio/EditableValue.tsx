import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { TextCaret } from './TextCaret';

type EditableValueProps = {
  value: string;
  onChange: (value: string) => void;
  /** Name of the field, for screen readers. */
  label: string;
  placeholder?: string;
  /** Shows the text cursor of the story at the end of the value. */
  isTyping?: boolean;
  className?: string;
};

/** Value of the demo typed by the story, or by the visitor. */
export const EditableValue: FC<EditableValueProps> = ({
  value,
  onChange,
  label,
  placeholder,
  isTyping = false,
  className,
}) => (
  <span className={cn('group/value relative flex min-w-0 flex-1', className)}>
    <input
      dir="auto"
      aria-label={label}
      value={value}
      placeholder={placeholder}
      onChange={({ target }) => onChange(target.value)}
      className="w-full min-w-0 truncate bg-transparent outline-none select-text placeholder:text-muted-foreground placeholder:italic"
    />
    {isTyping && (
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre group-focus-within/value:hidden"
      >
        <span className="invisible">{value}</span>
        <TextCaret />
      </span>
    )}
  </span>
);
