import type { UndoAPI } from '@intlayer/backend-contract/responseData';
import {
  type DefaultError,
  type DefaultedQueryObserverOptions,
  type DefaultOptions,
  type Mutation,
  MutationCache,
  QueryClient,
  QueryClientProvider,
  type QueryKey,
  type QueryObserverOptions,
  timeoutManager,
  type UseMutationOptions,
} from '@tanstack/react-query';
import {
  type FC,
  lazy,
  type PropsWithChildren,
  type RefObject,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';
import { type Tracker, useTracker } from 'react-intlayer/analytics';
import { useToast } from '../components/Toaster';

/** Loaded with the first deletion: most visitors never delete anything. */
const UndoToastAction = lazy(() =>
  import('./UndoToastAction').then((module) => ({
    default: module.UndoToastAction,
  }))
);

const isServer = typeof window === 'undefined';

/**
 * localStorage key of the query cache the provider used to persist. It held
 * session and user data, so it is removed from browsers that still have it.
 */
const LEGACY_PERSISTED_CACHE_KEY = 'intlayer-rq-cache';

// During SSR/prerender, react-query schedules `setTimeout`/`setInterval`
// timers for query garbage collection (`gcTime`) and background refetching
// (`refetchInterval`). A query built in the cache during render — even an
// `enabled: false` one — schedules its gcTime timer immediately. In Node,
// those pending timers keep the event loop alive, so the prerender server
// never closes and the build hangs after every page has been rendered.
//
// The server client never schedules a gcTime timer (see `ServerQueryClient`).
// The timers left — retry delays, `refetchInterval` — are `unref`-ed through
// react-query's timeout provider, so Node can exit while they are pending.
if (isServer) {
  const unref = (timer: unknown): void => {
    if (
      typeof timer === 'object' &&
      timer !== null &&
      'unref' in timer &&
      typeof (timer as { unref: unknown }).unref === 'function'
    ) {
      (timer as { unref: () => void }).unref();
    }
  };

  timeoutManager.setTimeoutProvider({
    setTimeout: (callback, delay) => {
      const timer = setTimeout(callback, delay);
      unref(timer);
      return timer;
    },
    clearTimeout: (timer) => clearTimeout(timer),
    setInterval: (callback, delay) => {
      const timer = setInterval(callback, delay);
      unref(timer);
      return timer;
    },
    clearInterval: (timer) => clearInterval(timer),
  });
}

/**
 * Retries a failed query once, except client errors (4xx): a not found or a
 * forbidden answer would fail the same way and only delay the error state.
 */
const shouldRetryQuery = (failureCount: number, error: unknown): boolean => {
  const status = (error as { status?: unknown } | null)?.status;
  const isClientError =
    typeof status === 'number' && status >= 400 && status < 500;

  return !isClientError && failureCount < 1;
};

const defaultQueryOptions: DefaultOptions = {
  queries: {
    retry: shouldRetryQuery,
    // Keep data fresh for 30 seconds to avoid unnecessary refetches during navigation
    staleTime: 30 * 1000,
    // Server: forced to Infinity by `ServerQueryClient`. Client: react-query's
    // default.
    // Only refetch on mount if data is stale (not every single mount)
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  },
  mutations: {
    retry: 0,
  },
};

const SHOW_ERROR_CODE = false;

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      onSuccess?: UseMutationOptions['onSuccess'];
      onError?: UseMutationOptions['onError'];
      invalidateQueries?: QueryKey[];
      resetQueries?: QueryKey[];
      /** Error codes the interface explains itself: no toast for them. */
      handledErrorCodes?: string[];
      /** Goal tracked with `useTracker` once the mutation succeeds. */
      signal?: string;
    };
  }
}

/** Time left to undo a deletion from its toast, in ms. */
const UNDO_TOAST_DURATION = 10_000;

/**
 * Time between two deletions of a same selection, in ms. Lists delete their
 * selected rows one request at a time: they share one toast.
 */
const UNDO_GROUP_DELAY = 2000;

/** Toast undoing one or several deletions made together. */
type UndoGroup = {
  deletionKey: string;
  deletedItemIds: string[];
  lastDeletionDate: number;
  toast: ReturnType<ReturnType<typeof useToast>['toast']>;
};

type AnyMutation = Mutation<unknown, unknown, unknown>;

const formatErrorCode = (errorCode: string) => errorCode.split('_').join(' ');

const errorNotification = (title: string, description: string) => ({
  title,
  description:
    typeof description === 'string' &&
    title.trim().toLowerCase() === description.trim().toLowerCase()
      ? undefined
      : description,
  variant: 'error' as const,
});

/**
 * Flattens the per-field validation messages of an `*_INVALID_FIELDS` API
 * error (`{ errors: { name: ['Name must be…'] } }`) into a single line.
 * Returns `undefined` when the error carries no field messages.
 */
const formatFieldErrors = (fieldErrors: unknown): string | undefined => {
  if (!fieldErrors || typeof fieldErrors !== 'object') return undefined;

  const messages = Object.values(fieldErrors as Record<string, unknown>)
    .flat()
    .filter((message): message is string => typeof message === 'string');

  return messages.length > 0 ? messages.join(' ') : undefined;
};

/**
 * Hook to handle error logging and toast notifications
 */
const useToastEvents = () => {
  const { toast } = useToast();
  const undoGroupRef = useRef<UndoGroup | null>(null);

  /** Shows the toast of a deletion, or adds it to the one of its selection. */
  const notifyDeletion = (
    { id }: UndoAPI,
    content: { title: string; description?: string },
    mutation: AnyMutation,
    queryClient: QueryClient
  ) => {
    const deletionKey = JSON.stringify(mutation.options.mutationKey ?? null);
    const previousGroup = undoGroupRef.current;
    const isSameSelection =
      previousGroup !== null &&
      previousGroup.deletionKey === deletionKey &&
      Date.now() - previousGroup.lastDeletionDate < UNDO_GROUP_DELAY;
    const deletedItemIds = isSameSelection
      ? [...previousGroup.deletedItemIds, id]
      : [id];
    const undoToast = {
      ...content,
      variant: 'success' as const,
      duration: UNDO_TOAST_DURATION,
      action: (
        <Suspense>
          <UndoToastAction
            deletedItemIds={deletedItemIds}
            meta={mutation.meta}
            queryClient={queryClient}
          />
        </Suspense>
      ),
    };

    if (isSameSelection) {
      previousGroup.toast.update({ ...undoToast, id: previousGroup.toast.id });
    }

    undoGroupRef.current = {
      deletionKey,
      deletedItemIds,
      lastDeletionDate: Date.now(),
      toast: isSameSelection ? previousGroup.toast : toast(undoToast),
    };
  };

  const onError: MutationCache['config']['onError'] = (error: any) => {
    const parsed = (() => {
      try {
        if (typeof error === 'string') return JSON.parse(error);
        if (error instanceof Error) return JSON.parse(error.message);
      } catch {
        // Not JSON: keep the raw error
      }
      return error;
    })();

    [parsed].flat().forEach((err: any) => {
      // Check for nested error object (standard in your API responses: { statusCode, error: { ... } })
      const apiError = err?.error ?? err;

      if (apiError?.code === 'RATE_LIMIT_EXCEEDED_UNAUTHENTICATED') {
        toast({
          title: apiError.message,
          variant: 'error',
        });
        return;
      }

      toast(
        errorNotification(
          formatErrorCode(
            SHOW_ERROR_CODE
              ? (apiError?.code ?? err?.code ?? 'Error')
              : (apiError?.title ?? err?.title ?? 'Error')
          ),
          formatFieldErrors(apiError?.errors) ??
            apiError?.message ??
            err?.message ??
            String(apiError ?? 'An error occurred')
        )
      );
    });
  };

  const onSuccess = (
    data: any,
    mutation: AnyMutation,
    queryClient: QueryClient
  ) => {
    if (data?.error) {
      toast(
        errorNotification(
          formatErrorCode(data.error.title ?? data.error.code ?? 'Error'),
          formatFieldErrors(data.error.errors) ??
            data.error.message ??
            data.error.code ??
            'An error occurred'
        )
      );
      return;
    }

    if (data?.message && data.undo) {
      notifyDeletion(
        data.undo,
        { title: data.message, description: data.description },
        mutation,
        queryClient
      );
      return;
    }

    if (data?.message) {
      toast({
        title: data.message,
        description: data.description,
        variant: 'success',
      });
    }
  };

  return {
    onError,
    onSuccess,
  };
};

/**
 * Query client for server rendering: every query gets `gcTime: Infinity`,
 * per-query overrides included (`useSession`, analytics…).
 *
 * A server client lives for one request, so collecting its queries is
 * pointless. A gcTime timer is also worse than useless there: it captures the
 * request's async context — router, query cache, rendered data and, in dev, the
 * whole SSR module graph — and keeps it alive until it fires, 30 minutes to 7
 * days later. `unref` lets the process exit but frees none of that memory.
 */
class ServerQueryClient extends QueryClient {
  override defaultQueryOptions<
    TQueryFnData = unknown,
    TError = DefaultError,
    TData = TQueryFnData,
    TQueryData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey,
    TPageParam = never,
  >(
    options:
      | QueryObserverOptions<
          TQueryFnData,
          TError,
          TData,
          TQueryData,
          TQueryKey,
          TPageParam
        >
      | DefaultedQueryObserverOptions<
          TQueryFnData,
          TError,
          TData,
          TQueryData,
          TQueryKey
        >
  ): DefaultedQueryObserverOptions<
    TQueryFnData,
    TError,
    TData,
    TQueryData,
    TQueryKey
  > {
    return { ...super.defaultQueryOptions(options), gcTime: Infinity };
  }
}

/** Creates a query client with the shared defaults (e.g. for router context). */
export const getQueryClient = (): QueryClient =>
  isServer
    ? new ServerQueryClient({ defaultOptions: defaultQueryOptions })
    : new QueryClient({ defaultOptions: defaultQueryOptions });

type ToastHandlers = ReturnType<typeof useToastEvents>;

/** Clients whose mutation cache already carries the provider handlers. */
const wiredQueryClients = new WeakSet<QueryClient>();

/**
 * Chains the toast handlers, the meta-driven invalidation and the tracked
 * goals onto the client's mutation cache, once per client. Chained rather than replaced: the router
 * SSR-query integration wraps `onError` to turn a `redirect()` thrown inside a
 * mutation into a navigation.
 */
const wireMutationCache = (
  queryClient: QueryClient,
  handlersRef: RefObject<ToastHandlers>,
  track: Tracker['track']
): QueryClient => {
  if (wiredQueryClients.has(queryClient)) return queryClient;
  wiredQueryClients.add(queryClient);

  const cache = queryClient.getMutationCache();
  const previousOnSuccess = cache.config.onSuccess;
  const previousOnError = cache.config.onError;

  cache.config.onSuccess = (...callbackArguments) => {
    previousOnSuccess?.(...callbackArguments);

    const [data, , , mutation] = callbackArguments;
    // The auth API resolves on failure, with `error` set
    const error = (data as { error?: { code?: string } } | undefined)?.error;
    const errorCode = error?.code;

    if (mutation.meta?.signal && !error) track(mutation.meta.signal);

    if (errorCode && mutation.meta?.handledErrorCodes?.includes(errorCode)) {
      return;
    }

    handlersRef.current.onSuccess(data, mutation, queryClient);
  };

  cache.config.onError = (...callbackArguments) => {
    previousOnError?.(...callbackArguments);
    handlersRef.current.onError?.(...callbackArguments);
  };

  cache.config.onSettled = (_data, _error, _variables, _result, mutation) => {
    mutation.meta?.invalidateQueries?.forEach((queryKey) => {
      queryClient.invalidateQueries({ queryKey });
    });
    mutation.meta?.resetQueries?.forEach((queryKey) => {
      queryClient.resetQueries({ queryKey });
    });
  };

  return queryClient;
};

type ReactQueryProviderProps = {
  /** Client shared with the router context; one is created when omitted. */
  client?: QueryClient;
};

export const ReactQueryProvider: FC<
  PropsWithChildren<ReactQueryProviderProps>
> = ({ children, client }) => {
  const toastHandlers = useToastEvents();
  const { track } = useTracker();
  // The cache config is wired once, so it reads the latest closures from a ref
  const handlersRef = useRef(toastHandlers);

  useEffect(() => {
    handlersRef.current = toastHandlers;
  });

  // oxlint-disable-next-line react/refs -- the ref is only read later, inside mutation callbacks
  const [queryClient] = useState(() =>
    wireMutationCache(client ?? getQueryClient(), handlersRef, track)
  );

  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_PERSISTED_CACHE_KEY);
    } catch {
      // Storage blocked (private mode, disabled site data): nothing to clean
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
