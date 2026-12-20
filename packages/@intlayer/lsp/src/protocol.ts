/**
 * Custom notifications the Intlayer language server sends to its client, on
 * top of the standard LSP surface. Kept in a dedicated module so the client
 * (the VS Code extension host) can import the contract without pulling in the
 * server entry point, which opens a connection on import.
 */

/**
 * Raised when a document references Intlayer dictionaries but the project has
 * none built under `system.unmergedDictionariesDir`.
 *
 * Unmerged dictionaries are only written by a dev build, or by any build when
 * the visual editor is enabled — a production build cleans the directory
 * without rewriting it. With nothing to validate against, the server would
 * report every key as undeclared, so it stays silent and asks the client to
 * run the build instead.
 */
export const DICTIONARIES_NOT_BUILT_NOTIFICATION =
  'intlayer/dictionariesNotBuilt';

/** Payload of {@link DICTIONARIES_NOT_BUILT_NOTIFICATION}. */
export type DictionariesNotBuiltParams = {
  /** Root directory of the project whose dictionaries are missing. */
  baseDir: string;
};

/**
 * Features a client implements on its own, so the server leaves them out
 * instead of answering twice. Every flag defaults to `false`: editors other
 * than VS Code (Zed, Neovim, Helix, Claude Code) get the full LSP behaviour.
 */
export type IntlayerClientFeatures = {
  /** Go-to-Definition from a content file to the components using it. */
  contentDefinition?: boolean;
  /** Building dictionaries on {@link DICTIONARIES_NOT_BUILT_NOTIFICATION}. */
  dictionaryBuild?: boolean;
  /** Watching content, configuration and built dictionary files. */
  fileWatching?: boolean;
  /** Every request on Vue, Svelte and Astro single-file components. */
  singleFileComponents?: boolean;
  /** Flagging content fields and dictionaries no source file reads. */
  unusedFields?: boolean;
  /** Inline previews of field values in source files. */
  valuePreview?: boolean;
};

/** `initializationOptions` the server reads from the `initialize` request. */
export type IntlayerInitializationOptions = {
  clientFeatures?: IntlayerClientFeatures;
};
