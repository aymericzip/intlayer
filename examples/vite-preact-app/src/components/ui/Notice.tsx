import type { ComponentChildren, FunctionComponent } from 'preact';
import { cn } from './cn';

type NoticeTone = 'info' | 'success' | 'warning' | 'error';

type NoticeProps = {
  tone?: NoticeTone;
  children: ComponentChildren;
};

const TONE_DOT_CLASS_NAMES: Record<NoticeTone, string> = {
  info: 'bg-neutral',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
};

/** A short message about the state of a demo, such as a missing setup. */
export const Notice: FunctionComponent<NoticeProps> = ({
  tone = 'info',
  children,
}) => (
  <div className="flex gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6">
    <span
      aria-hidden
      className={cn(
        'mt-2.5 size-1.5 shrink-0 rounded-full',
        TONE_DOT_CLASS_NAMES[tone]
      )}
    />
    <div className="min-w-0">{children}</div>
  </div>
);
