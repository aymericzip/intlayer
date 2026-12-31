import type { Dictionary } from '@intlayer/types/dictionary';
import type { FlagDefinitions, FlagValues } from '@intlayer/types/flag';

/** State served by `intlayer live` on `/state` and `/events`. */
export type LiveState = {
  /** Feature flag values, by key. */
  flags?: FlagValues;
  /** Rules and content set in the CMS, by flag key (applied before the build's). */
  flagDefinitions?: FlagDefinitions;
  /** Revision of each dictionary, by key. */
  dictionaries?: Record<string, string>;
};

export type LiveStateChange = {
  /** Tag of the state (ETag of `/state`, event id of `/events`). */
  tag: string | undefined;
  /** Whether the state differs from the one the page was rendered with. */
  isChange: boolean;
};

export type LiveStateListener = (
  state: LiveState,
  change: LiveStateChange
) => void;

/**
 * File `intlayer live` writes for the application server it starts, which reads
 * it before its first render instead of rendering the build once.
 */
export type LiveBootSnapshot = {
  tag: string;
  state: LiveState;
  /** Dictionaries changed since the build, one per key and locale. */
  dictionaries: Dictionary[];
};

/** What a server render sends so the browser hydrates the same content. */
export type LiveTransferRecord = {
  /** Flag values read on the server. */
  flags?: FlagValues;
  /** Live dictionaries read on the server, one per key and locale. */
  dictionaries?: Dictionary[];
};

/** Requests the inline script of `index.html` starts before the entry JS. */
export type LiveStartup = {
  /**
   * Revisions known when the page starts: those of the page headers (changed
   * dictionaries only), else `/state`, `undefined` when it failed or came late.
   */
  state: Promise<LiveState | undefined>;
  /** Changed dictionaries the page starts with, by URL. */
  responses: Record<string, Promise<Response | undefined> | undefined>;
  /**
   * Startup dictionaries changed since the build, when the page headers tell:
   * their chunks are not preloaded.
   */
  changed?: Record<string, string>;
  /**
   * Whether the HTML already holds content (prerendered, or a template filled
   * by a server): it must hydrate with the content of the build.
   */
  isPrerendered?: boolean;
};

/** Links of `intlayer live`, answered by `/_intlayer/health`. */
export type LiveHealth = {
  status: 'ok';
  /** `proxy`: serves the application too. `standalone`: its own port. */
  mode: 'proxy' | 'standalone';
  /** Whether the connection to the backend of Studio is open. */
  isStudioConnected: boolean;
  /** Last id Studio sent to test the connection, `null` before the first. */
  lastCheckId: string | null;
  /** Whether the proxied application answers; `null` when standalone. */
  isApplicationReachable: boolean | null;
  /** Whether an application server read the live routes since the start. */
  isReadByServer: boolean;
};
