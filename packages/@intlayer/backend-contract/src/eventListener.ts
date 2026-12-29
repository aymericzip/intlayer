import { defineRoute, defineRouteGroup } from './defineRoute';
import type { DictionaryAPI } from './dictionary';
import type { FlagAPI } from './flag';

/** Live dictionary change stream (server-sent events). */
export const eventListenerContract = defineRouteGroup({
  prefix: '/api/event-listener',
  tag: 'Event listener',
  routes: {
    checkDictionaryChangeSSE: defineRoute({
      method: 'GET',
      path: '/',
      summary:
        'Stream dictionary and feature flag changes of the project (server-sent events)',
      schemas: {},
    }),
  },
});

/** Route definitions of the event listener group, by name. */
export type EventListenerRoutes = (typeof eventListenerContract)['routes'];

/**
 * Message pushed on the change stream: a dictionary, a feature flag, the
 * check id of a connection test, or the names of changed database tables.
 */
export type MessageEventData =
  | {
      object: 'DICTIONARY';
      status: 'ADDED' | 'UPDATED' | 'DELETED' | 'CREATED';
      data: DictionaryAPI;
    }
  | {
      object: 'FLAG';
      status: 'UPDATED' | 'DELETED';
      data: FlagAPI;
    }
  | {
      object: 'LIVE_CHECK';
      status: 'CREATED';
      data: { id: string };
    }
  | {
      /** Tables of Intlayer Database whose records or rules changed. */
      object: 'DATABASE';
      status: 'UPDATED';
      data: { tables: string[] };
    };
