import type { FlagValues } from '@intlayer/types/flag';

/** Path of the live sync server streaming the flag values. */
export const FLAG_EVENTS_PATH = '/flags/events';

/** Delay before the first reconnection after an error. */
export const FLAG_RECONNECT_INITIAL_DELAY_MS = 3000;

/** Longest delay between two reconnections. */
export const FLAG_RECONNECT_MAX_DELAY_MS = 60_000;

export type ConnectFlagLiveSyncOptions = {
  /** Delay before the first reconnection. Default: 3 s */
  initialDelayMs?: number;
  /** Longest delay between two reconnections. Default: 60 s */
  maxDelayMs?: number;
};

/**
 * Listens to the flag values streamed by `intlayer live`
 * (`${liveSyncURL}/flags/events`). Each message carries every value.
 * Browsers only: without `EventSource` (Node), connects nothing.
 *
 * After an error, reconnects with a delay that doubles up to `maxDelayMs`,
 * instead of the browser's fixed 3 s retry: an app started without
 * `intlayer live` does not fill the console.
 *
 * @param liveSyncURL - `editor.liveSyncURL` of the configuration.
 * @param onValues - Called with the values of each message.
 * @returns Closes the connection.
 */
export const connectFlagLiveSync = (
  liveSyncURL: string,
  onValues: (values: FlagValues) => void,
  {
    initialDelayMs = FLAG_RECONNECT_INITIAL_DELAY_MS,
    maxDelayMs = FLAG_RECONNECT_MAX_DELAY_MS,
  }: ConnectFlagLiveSyncOptions = {}
): (() => void) => {
  if (typeof EventSource === 'undefined') return () => {};

  const eventsURL = `${liveSyncURL.replace(/\/$/, '')}${FLAG_EVENTS_PATH}`;
  let eventSource: EventSource | undefined;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  let reconnectDelay = initialDelayMs;
  let isDisconnected = false;

  const connect = () => {
    eventSource = new EventSource(eventsURL);

    eventSource.onopen = () => {
      reconnectDelay = initialDelayMs;
    };

    eventSource.onmessage = ({ data }: MessageEvent<string>) => {
      try {
        const values: unknown = JSON.parse(data);

        if (values && typeof values === 'object' && !Array.isArray(values)) {
          onValues(values as FlagValues);
        }
      } catch {
        // Malformed message: keep the current values
      }
    };

    eventSource.onerror = () => {
      // Take the retry over from the browser
      eventSource?.close();

      if (isDisconnected) return;

      reconnectTimer = setTimeout(connect, reconnectDelay);
      reconnectDelay = Math.min(reconnectDelay * 2, maxDelayMs);
    };
  };

  connect();

  return () => {
    isDisconnected = true;
    clearTimeout(reconnectTimer);
    eventSource?.close();
  };
};
