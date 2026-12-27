import { Button } from '@intlayer/design-system/button';
import { ArrowUp } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren } from 'react';
import { type IntlayerNode, useIntlayer } from 'react-intlayer';
import { PanelHeader } from './PanelHeader';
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

/** Exchange shown in the chat, from the request to the result. */
type ChatConversation = Record<
  'request' | 'proposal' | 'result',
  IntlayerNode<string>
>;

type ChatPanelProps = {
  /** Characters of the request typed so far. */
  typedLength: number;
  isSent: boolean;
  isApproved: boolean;
  /** Renames the checkout button by default. */
  conversation?: ChatConversation;
  onSend: () => void;
  onClose: () => void;
  /** Answers under the proposal, when no dialog asks for the approval. */
  onApprove?: () => void;
  onDecline?: () => void;
};

/** Assistant of Studio, answering a request about the whole project. */
export const ChatPanel: FC<ChatPanelProps> = ({
  typedLength,
  isSent,
  isApproved,
  conversation,
  onSend,
  onClose,
  onApprove,
  onDecline,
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
    approveLabel,
    declineLabel,
  } = useIntlayer('studio-story-ui');
  const { request, proposal, result } = conversation ?? {
    request: chatRequest,
    proposal: chatProposal,
    result: chatResult,
  };

  return (
    <>
      <PanelHeader onClose={onClose}>{chatTitle}</PanelHeader>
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
            <ChatMessage isFromUser>{request}</ChatMessage>
            <ChatMessage>{proposal}</ChatMessage>
            {onApprove && onDecline && !isApproved && (
              <span className="flex gap-2">
                <Button
                  label={approveLabel.value}
                  color="text"
                  size="sm"
                  onClick={onApprove}
                >
                  {approveLabel}
                </Button>
                <Button
                  label={declineLabel.value}
                  variant="outline"
                  color="text"
                  size="sm"
                  onClick={onDecline}
                >
                  {declineLabel}
                </Button>
              </span>
            )}
          </>
        )}
        {isApproved && (
          <>
            <ChatMessage isFromUser>{chatApproval}</ChatMessage>
            <ChatMessage>{result}</ChatMessage>
          </>
        )}
      </div>
      <div className="m-3 flex shrink-0 flex-col gap-2 rounded-2xl bg-text/5 p-3 ring-2 ring-text/15 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl">
        <span className="min-h-10 leading-relaxed">
          {isSent || typedLength === 0 ? (
            <span className="text-muted-foreground">{chatPlaceholder}</span>
          ) : (
            <>
              {request.value.slice(0, typedLength)}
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
          disabled={isSent || typedLength === 0}
          onClick={onSend}
        />
      </div>
    </>
  );
};
