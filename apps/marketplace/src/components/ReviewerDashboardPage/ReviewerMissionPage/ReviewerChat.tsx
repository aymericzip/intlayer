import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import type { ResponseData, ReviewerMessageAPI } from '#/types/reviewer';
import { ChatBubble } from '#components/Chat/ChatBubble';
import { ChatComposer } from '#components/Chat/ChatComposer';
import {
  getChatStreamUrl,
  useGetChatHistory,
  useSendReviewerMessage,
} from '#hooks/useReviewerAPI';

type ReviewerChatProps = {
  missionId: string;
  currentUserId: string;
};

/**
 * Merges message lists, deduping by id and keeping ascending chronological
 * order. Later occurrences of the same id win (server copy replaces optimistic).
 */
const mergeMessages = (
  ...lists: ReviewerMessageAPI[][]
): ReviewerMessageAPI[] => {
  const byId = new Map<string, ReviewerMessageAPI>();
  for (const list of lists) {
    for (const message of list) byId.set(message.id, message);
  }
  return [...byId.values()].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
};

export const ReviewerChat: FC<ReviewerChatProps> = ({
  missionId,
  currentUserId,
}) => {
  const { sendAMessageToStart } = useIntlayer('contact-chat');
  const formatDate = useDate();
  const { data, refetch: refetchHistory } = useGetChatHistory(missionId);
  const { mutate: sendMessage, isPending } = useSendReviewerMessage();
  const [content, setContent] = useState('');
  const [liveMessages, setLiveMessages] = useState<ReviewerMessageAPI[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  const history = data?.data;

  // Merge the fetched history with locally known (SSE + optimistic) messages,
  // deduping by id and keeping chronological order. Never overwrite — the
  // stream may hold messages the history query has not caught up with yet.
  useEffect(() => {
    if (!history || history.length === 0) return;
    setLiveMessages((prev) => mergeMessages(prev, history));
  }, [history]);

  useEffect(() => {
    const eventSource = new EventSource(getChatStreamUrl(missionId));

    // The browser reconnects on its own after a network error, but the stream
    // only holds new messages: read again those sent in the meantime.
    let hasConnected = false;
    eventSource.onopen = () => {
      if (hasConnected) refetchHistory();
      hasConnected = true;
    };

    eventSource.onmessage = (event) => {
      try {
        const msg: ReviewerMessageAPI = JSON.parse(event.data);
        setLiveMessages((prev) => mergeMessages(prev, [msg]));
      } catch {
        // ignore malformed events
      }
    };

    return () => eventSource.close();
  }, [missionId, refetchHistory]);

  useEffect(() => {
    // Scrolls the list only: the page must not move
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [liveMessages.length]);

  const handleSend = () => {
    if (!content.trim()) return;
    const text = content.trim();
    setContent('');
    sendMessage(
      { missionId, content: text },
      {
        onSuccess: (res: ResponseData<ReviewerMessageAPI>) => {
          const sent = res?.data;
          if (sent) setLiveMessages((prev) => mergeMessages(prev, [sent]));
        },
        // Give the text back, unless another message was started
        onError: () => setContent((current) => current || text),
      }
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        aria-live="polite"
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
      >
        {liveMessages.length === 0 && (
          <p className="m-auto text-center text-sm text-balance text-muted-foreground">
            {sendAMessageToStart}
          </p>
        )}
        {liveMessages.map((message) => (
          <ChatBubble
            key={message.id}
            isMine={message.senderId === currentUserId}
            details={formatDate(message.createdAt, {
              hour: '2-digit',
              minute: '2-digit',
            })}
          >
            {message.content}
          </ChatBubble>
        ))}
      </div>

      <ChatComposer
        value={content}
        onChange={setContent}
        onSend={handleSend}
        isSending={isPending}
      />
    </div>
  );
};
