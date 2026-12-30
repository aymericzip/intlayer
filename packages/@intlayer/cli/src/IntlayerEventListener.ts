import type { DictionaryAPI, FlagAPI, MessageEventData } from '@intlayer/api';
import { getIntlayerAPIProxy, intlayerVersionHeaders } from '@intlayer/api';
import { auth, log } from '@intlayer/config/built';
import { getAppLogger } from '@intlayer/config/logger';
import { extractErrorMessage } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { type ErrorEvent, EventSource } from 'eventsource';

/** Longest delay between two connection attempts. */
const MAX_RECONNECT_DELAY_MS = 30_000;

/** HTTP errors that a later attempt can solve. */
const RETRYABLE_CLIENT_ERRORS = new Set([401, 408, 429]);

/** True when Studio refuses the connection for good (wrong URL, no access). */
const isConnectionRefused = (statusCode: number | undefined): boolean =>
  statusCode !== undefined &&
  statusCode >= 400 &&
  statusCode < 500 &&
  !RETRYABLE_CLIENT_ERRORS.has(statusCode);

export type IntlayerMessageEvent = MessageEvent;

/**
 * IntlayerEventListener class to listen for dictionary changes via SSE (Server-Sent Events).
 *
 * Usage example:
 *
 *   import { buildIntlayerDictionary } from './transpiler/declaration_file_to_dictionary/intlayer_dictionary';
 *   import { IntlayerEventListener } from '@intlayer/api';
 *
 *   export const checkDictionaryChanges = async () => {
 *     // Instantiate the listener
 *     const eventListener = new IntlayerEventListener();
 *
 *     // Set up your callbacks
 *     eventListener.onDictionaryChange = async (dictionary) => {
 *       await buildIntlayerDictionary(dictionary);
 *     };
 *
 *     // Initialize the listener
 *     await eventListener.initialize();
 *
 *     // Optionally, clean up later when you’re done
 *     // eventListener.cleanup();
 *   };
 */
export class IntlayerEventListener {
  private appLogger = getAppLogger({ log });

  private eventSource: EventSource | null = null;
  private reconnectAttempts = 0;
  private readonly reconnectDelay = 1000; // Start with 1 second
  private isManuallyDisconnected = false;
  private reconnectTimeout: NodeJS.Timeout | null = null;

  /**
   * Callback triggered when a Dictionary is ADDED.
   */
  public onDictionaryAdded?: (dictionary: DictionaryAPI) => any;

  /**
   * Callback triggered when a Dictionary is UPDATED.
   */
  public onDictionaryChange?: (dictionary: DictionaryAPI) => any;

  /**
   * Callback triggered when a Dictionary is DELETED.
   */
  public onDictionaryDeleted?: (dictionary: DictionaryAPI) => any;

  /**
   * Callback triggered when the value or the declaration of a feature flag
   * changes in the CMS.
   */
  public onFlagChange?: (flag: FlagAPI) => any;

  /**
   * Callback triggered when a feature flag is DELETED from the CMS.
   */
  public onFlagDeleted?: (flag: FlagAPI) => any;

  /**
   * Callback triggered when Studio tests the connection.
   */
  public onLiveCheck?: (checkId: string) => void;

  /**
   * Callback triggered when records of these tables change.
   */
  public onDatabaseChange?: (tables: string[]) => void;

  /**
   * Callback triggered when connection is established or re-established.
   */
  public onConnectionOpen?: () => any;

  /**
   * Callback triggered when connection encounters an error.
   */
  public onConnectionError?: (error: Event) => any;

  constructor(
    private intlayerConfig: Pick<IntlayerConfig, 'log' | 'auth'> = {
      log,
      auth,
    },
    /** `editor` for a code editor: it takes no live server of the plan. */
    private clientType: 'live' | 'editor' = 'live'
  ) {
    this.appLogger = getAppLogger(this.intlayerConfig);
  }

  /**
   * Initializes the EventSource connection using the given intlayerConfig
   * (or the default config if none was provided).
   */
  public async initialize(): Promise<void> {
    this.isManuallyDisconnected = false;
    await this.connect();
  }

  /**
   * Establishes the EventSource connection with automatic reconnection support.
   */
  private async connect(): Promise<void> {
    try {
      const backendURL = this.intlayerConfig.auth.backendURL;

      // Retrieve the access token via proxy
      const accessToken = await getIntlayerAPIProxy(
        undefined,
        this.intlayerConfig
      ).oAuth.getOAuth2AccessToken();

      if (!accessToken) {
        throw new Error('Failed to retrieve access token');
      }

      const API_ROUTE = `${backendURL}/api/event-listener`;

      // Stopped while the token was requested
      if (this.isManuallyDisconnected) return;

      // Close existing connection if any
      if (this.eventSource) {
        this.eventSource.close();
      }

      this.eventSource = new EventSource(API_ROUTE, {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            headers: {
              ...(init?.headers ?? {}),
              // A client sending no version (or 9.x) receives v9-shaped content
              ...intlayerVersionHeaders,
              'x-intlayer-client': this.clientType,
              Authorization: `Bearer ${accessToken.data?.accessToken}`,
            },
          }),
      });

      this.eventSource.onopen = () => {
        this.reconnectAttempts = 0;
        this.onConnectionOpen?.();
      };

      this.eventSource.onmessage = (event) => this.handleMessage(event);
      this.eventSource.onerror = (event) => this.handleError(event);
    } catch (error) {
      this.appLogger(
        [
          'Failed to establish EventSource connection:',
          extractErrorMessage(error),
        ],
        { level: 'error' }
      );
      this.scheduleReconnect();
    }
  }

  /**
   * Cleans up (closes) the EventSource connection.
   */
  public cleanup(): void {
    this.isManuallyDisconnected = true;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  /**
   * Schedules a reconnection attempt with exponential backoff. Never gives up:
   * `intlayer live` runs as long as the application it serves.
   */
  private scheduleReconnect(): void {
    if (this.isManuallyDisconnected) return;

    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);

    const delay = Math.min(
      this.reconnectDelay * 2 ** this.reconnectAttempts,
      MAX_RECONNECT_DELAY_MS
    );

    this.reconnectAttempts++;

    this.appLogger(
      `Scheduling reconnection attempt ${this.reconnectAttempts} in ${delay}ms`
    );

    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      void this.connect();
    }, delay);
  }

  /**
   * Handles incoming SSE messages, parses the event data,
   * and invokes the appropriate callback.
   */
  private async handleMessage(event: IntlayerMessageEvent): Promise<void> {
    try {
      const { data } = event;

      const dataJSON: MessageEventData[] = JSON.parse(data);

      for (const dataEl of dataJSON) {
        switch (dataEl.object) {
          case 'DICTIONARY':
            switch (dataEl.status) {
              case 'ADDED':
                await this.onDictionaryAdded?.(dataEl.data);
                break;
              case 'UPDATED':
                await this.onDictionaryChange?.(dataEl.data);
                break;
              case 'DELETED':
                await this.onDictionaryDeleted?.(dataEl.data);
                break;
              default:
                this.appLogger(
                  ['Unhandled dictionary status:', dataEl.status],
                  {
                    level: 'error',
                  }
                );
                break;
            }
            break;
          case 'FLAG':
            if (dataEl.status === 'DELETED') {
              await this.onFlagDeleted?.(dataEl.data);
            } else {
              await this.onFlagChange?.(dataEl.data);
            }
            break;
          case 'LIVE_CHECK':
            this.onLiveCheck?.(dataEl.data.id);
            break;
          case 'DATABASE':
            this.onDatabaseChange?.(dataEl.data.tables);
            break;
          default:
            this.appLogger(
              ['Unknown object type:', (dataEl as { object: string }).object],
              {
                level: 'error',
              }
            );
            break;
        }
      }
    } catch (error) {
      this.appLogger(['Error processing dictionary update:', error], {
        level: 'error',
      });
    }
  }

  /**
   * Reconnects after an error, unless Studio refuses the connection.
   */
  private handleError(event: ErrorEvent): void {
    // Reported by the callback, or here without one
    if (!this.onConnectionError) {
      this.appLogger(
        `EventSource error: ${event.message ?? 'connection closed'}`,
        { level: 'error' }
      );
    }

    this.onConnectionError?.(event);

    if (isConnectionRefused(event.code)) {
      this.appLogger(
        `Studio refused the connection (${event.code}): check the URL and the access key`,
        { level: 'error' }
      );
      this.cleanup();
      return;
    }

    // The EventSource would retry by itself with the same, maybe expired, token
    this.eventSource?.close();
    this.eventSource = null;
    this.scheduleReconnect();
  }
}
