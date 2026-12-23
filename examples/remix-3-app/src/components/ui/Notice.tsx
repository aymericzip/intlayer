import type { Handle, RemixNode } from 'remix/component';
import { cn } from './public/cn';

export type NoticeTone = 'info' | 'success' | 'warning' | 'error';

type NoticeProps = {
  tone?: NoticeTone;
  children?: RemixNode;
};

const TONE_DOT_CLASS_NAMES: Record<NoticeTone, string> = {
  info: 'bg-neutral',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
};

/** A short message about the state of a demo, such as a missing setup. */
export const Notice = (handle: Handle<NoticeProps>) => () => (
  <div class="flex gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6">
    <span
      aria-hidden="true"
      class={cn(
        'mt-2.5 size-1.5 shrink-0 rounded-full',
        TONE_DOT_CLASS_NAMES[handle.props.tone ?? 'info']
      )}
    />
    <div class="min-w-0">{handle.props.children}</div>
  </div>
);
