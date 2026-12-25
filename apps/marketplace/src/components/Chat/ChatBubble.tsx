import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

type ChatBubbleProps = {
  /** Whether the visitor wrote the message. */
  isMine: boolean;
  /** Dimmed until the server has the message. */
  isPending?: boolean;
  /** Line under the message, such as its time. */
  details?: ReactNode;
  children: ReactNode;
};

/** Message of a conversation. */
export const ChatBubble: FC<ChatBubbleProps> = ({
  isMine,
  isPending = false,
  details,
  children,
}) => (
  <div className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
    <div
      className={cn(
        'max-w-[min(24rem,85%)] rounded-2xl px-4 py-2 text-sm text-text transition-opacity motion-reduce:transition-none',
        isMine ? 'rounded-ee-sm bg-text/10' : 'rounded-es-sm bg-text/5',
        isPending && 'opacity-60'
      )}
    >
      <p dir="auto" className="wrap-break-word whitespace-pre-wrap">
        {children}
      </p>
      {details && (
        <p className="mt-0.5 text-xs text-muted-foreground">{details}</p>
      )}
    </div>
  </div>
);
