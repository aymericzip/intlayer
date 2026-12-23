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
