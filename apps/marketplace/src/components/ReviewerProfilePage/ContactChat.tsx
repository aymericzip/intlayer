import { Container } from '@intlayer/design-system/container';
import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ReviewerProfileAPI } from '#/types/reviewer';
import { ChatBubble } from '#components/Chat/ChatBubble';
import { ChatComposer } from '#components/Chat/ChatComposer';
import { useContactReviewer } from '#hooks/useReviewerAPI';

type Message = { id: number; text: string; isSent: boolean };

type ContactChatProps = {
  reviewer: ReviewerProfileAPI;
};

/** Messages sent to a reviewer before a mission, forwarded by email. */
export const ContactChat: FC<ContactChatProps> = ({ reviewer }) => {
  const content = useIntlayer('contact-chat');
  const { fallbackName } = useIntlayer('reviewer-profile-page');

  const { mutate: contact, isPending } = useContactReviewer();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  // Scrolls the list only: the page must not move
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;

    const id = Date.now();
    setMessages((previous) => [...previous, { id, text, isSent: false }]);
    setInput('');

    contact(
      { reviewerId: reviewer.id, message: text },
      {
        onSuccess: () =>
          setMessages((previous) =>
            previous.map((message) =>
              message.id === id ? { ...message, isSent: true } : message
            )
          ),
        onError: () => {
          setMessages((previous) =>
            previous.filter((message) => message.id !== id)
          );
          // Give the text back, unless another message was started
          setInput((current) => current || text);
        },
      }
    );
  };

  return (
    <Container
      border
      borderColor="neutral"
      roundedSize="3xl"
      className="overflow-hidden bg-background"
    >
      <div className="flex flex-col gap-1 border-b border-text/10 px-5 py-4">
        <h2 className="text-base font-medium">
          {content.contact} {reviewer.name ?? fallbackName}
        </h2>
        <p className="text-sm text-muted-foreground">
          {content.eachMessageIsForwardedBy}
        </p>
      </div>

      <div
        ref={listRef}
        aria-live="polite"
        className="flex max-h-96 min-h-32 flex-col gap-3 overflow-y-auto p-4"
      >
        {messages.length === 0 && (
          <p className="m-auto text-center text-sm text-balance text-muted-foreground">
            {content.sendAMessageToStart}
          </p>
        )}
        {messages.map((message) => (
          <ChatBubble key={message.id} isMine isPending={!message.isSent}>
            {message.text}
          </ChatBubble>
        ))}
      </div>

      <ChatComposer
        value={input}
        onChange={setInput}
        onSend={handleSend}
        isSending={isPending}
      />
    </Container>
  );
};
