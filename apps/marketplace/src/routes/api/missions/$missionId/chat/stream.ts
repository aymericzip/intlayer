import { createFileRoute } from '@tanstack/react-router';
import { ObjectId } from 'mongodb';
import {
  findLatestMessageId,
  findMessagesAfter,
  toMessageAPI,
} from '#/server/messages';
import { loadMissionForParticipant } from '#/server/missionAccess';

/** How often the stream looks for new messages. */
const POLL_INTERVAL_MILLISECONDS = 2_000;

/** Comment sent when idle, so proxies do not close the connection. */
const KEEP_ALIVE_INTERVAL_MILLISECONDS = 25_000;

export const Route = createFileRoute('/api/missions/$missionId/chat/stream')({
  server: {
    handlers: {
      /** Server-sent events: each new message of the mission chat. */
      GET: async ({ request, params }) => {
        const participant = await loadMissionForParticipant(
          request,
          params.missionId
        );

        if ('response' in participant) return participant.response;

        const missionId = participant.mission._id;
        const encoder = new TextEncoder();
        let lastMessageId =
          (await findLatestMessageId(missionId)) ??
          ObjectId.createFromTime(Math.floor(Date.now() / 1_000));
        let pollTimer: ReturnType<typeof setInterval> | undefined;
        let keepAliveTimer: ReturnType<typeof setInterval> | undefined;

        const stop = () => {
          clearInterval(pollTimer);
          clearInterval(keepAliveTimer);
        };

        const stream = new ReadableStream<Uint8Array>({
          start: (controller) => {
            const write = (chunk: string) => {
              try {
                controller.enqueue(encoder.encode(chunk));
              } catch {
                // Closed by the client meanwhile
                stop();
              }
            };

            write(': connected\n\n');

            let isPolling = false;

            pollTimer = setInterval(async () => {
              if (isPolling) return;

              isPolling = true;

              try {
                const messages = await findMessagesAfter(
                  missionId,
                  lastMessageId
                );

                for (const message of messages) {
                  lastMessageId = message._id;
                  write(`data: ${JSON.stringify(toMessageAPI(message))}\n\n`);
                }
              } catch (error) {
                console.error('[marketplace] chat polling failed:', error);
              } finally {
                isPolling = false;
              }
            }, POLL_INTERVAL_MILLISECONDS);

            keepAliveTimer = setInterval(
              () => write(': keep-alive\n\n'),
              KEEP_ALIVE_INTERVAL_MILLISECONDS
            );

            request.signal.addEventListener('abort', () => {
              stop();

              try {
                controller.close();
              } catch {
                // Already closed
              }
            });
          },
          cancel: stop,
        });

        return new Response(stream, {
          headers: {
            'content-type': 'text/event-stream; charset=utf-8',
            'cache-control': 'no-cache, no-transform',
            connection: 'keep-alive',
            'x-accel-buffering': 'no',
          },
        });
      },
    },
  },
});
