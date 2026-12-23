import { Button } from '@intlayer/design-system/button';
import { cn } from '@intlayer/design-system/utils';
import { ArrowUp } from 'lucide-react';
import type { FC, PropsWithChildren } from 'react';
import { useIntlayer } from 'react-intlayer';
import { TextCaret } from './TextCaret';

type ChatMessageProps = PropsWithChildren<{ isFromUser?: boolean }>;

const ChatMessage: FC<ChatMessageProps> = ({ isFromUser, children }) => (
  <p
    className={cn(
      'animate-in fade-in slide-in-from-bottom-2 leading-relaxed duration-300 motion-reduce:animate-none',
      isFromUser
        ? 'ms-auto max-w-[90%] rounded-xl rounded-se-none bg-text px-4 py-2 text-text-opposite'
        : 'text-muted-foreground'
    )}
  >
    {children}
  </p>
);

type ChatPanelProps = {
  /** Characters of the request typed so far. */
  typedLength: number;
  isSent: boolean;
  isApproved: boolean;
};

/** Assistant of Studio, answering a request about the whole project. */
export const ChatPanel: FC<ChatPanelProps> = ({
  typedLength,
  isSent,
  isApproved,
}) => {
  const {
    chatTitle,
    chatGreeting,
    chatPlaceholder,
    chatRequest,
    chatProposal,
    chatApproval,
    chatResult,
    sendLabel,
  } = useIntlayer('studio-story-ui');

  return (
    <>
      <div className="flex h-11 shrink-0 items-center border-b border-neutral/20 px-4 text-xs font-medium">
        {chatTitle}
      </div>
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4',
          // Keeps the last answer in view, as a chat does
          isSent && 'justify-end'
        )}
      >
        <ChatMessage>{chatGreeting}</ChatMessage>
        {isSent && (
          <>
            <ChatMessage isFromUser>{chatRequest}</ChatMessage>
            <ChatMessage>{chatProposal}</ChatMessage>
          </>
        )}
        {isApproved && (
          <>
            <ChatMessage isFromUser>{chatApproval}</ChatMessage>
            <ChatMessage>{chatResult}</ChatMessage>
          </>
        )}
      </div>
      <div className="m-3 flex shrink-0 flex-col gap-2 rounded-2xl bg-text/5 p-3 ring-2 ring-text/15">
        <span className="min-h-10 leading-relaxed">
          {isSent || typedLength === 0 ? (
            <span className="text-neutral">{chatPlaceholder}</span>
          ) : (
            <>
              {chatRequest.value.slice(0, typedLength)}
              <TextCaret />
            </>
          )}
        </span>
        <Button
          label={sendLabel.value}
          Icon={ArrowUp}
          color="text"
          size="icon-md"
          className="ms-auto"
        />
      </div>
    </>
  );
};
