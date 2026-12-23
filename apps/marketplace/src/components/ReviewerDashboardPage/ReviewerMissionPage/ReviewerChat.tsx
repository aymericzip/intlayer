import { Button } from '@intlayer/design-system/button';
import { Send } from 'lucide-react';
import { type FC, useEffect, useRef, useState } from 'react';
import type { ResponseData, ReviewerMessageAPI } from '#/types/reviewer';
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
  const { data, refetch: refetchHistory } = useGetChatHistory(missionId);
  const { mutate: sendMessage, isPending } = useSendReviewerMessage();
  const [content, setContent] = useState('');
  const [liveMessages, setLiveMessages] = useState<ReviewerMessageAPI[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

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
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {liveMessages.length === 0 && (
          <p className="py-8 text-center text-sm text-neutral">
            No messages yet. Start the conversation!
          </p>
        )}
        {liveMessages.map((msg) => {
          const isMe = msg.senderId === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs rounded-2xl px-4 py-2 text-sm ${
                  isMe
                    ? 'rounded-ee-sm bg-text/10 text-text'
                    : 'rounded-es-sm border border-neutral/20 bg-card'
                }`}
              >
                <p>{msg.content}</p>
                <p className="mt-0.5 text-xs text-neutral">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-end gap-2 border-t border-neutral/20 p-3">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Type a message..."
          className="flex-1 resize-none rounded-xl border border-neutral/20 bg-card px-3 py-2 text-sm focus:outline-none"
        />
        <Button
          type="button"
          size="icon-md"
          color="text"
          Icon={Send}
          onClick={handleSend}
          disabled={isPending || !content.trim()}
          label="Send message"
        />
      </div>
    </div>
  );
};
