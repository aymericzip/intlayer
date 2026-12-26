import {
  editDictionaryByKeyPath,
  getContentNodeByKeyPath,
  renameContentNodeByKeyPath,
} from '@intlayer/core/dictionaryManipulator';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  ContentNode,
  Dictionary,
  LocalDictionaryId,
} from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import { MessageKey } from '../messageKey';
import {
  CrossFrameMessenger,
  type MessengerConfig,
} from './CrossFrameMessenger';
import { CrossFrameStateManager } from './CrossFrameStateManager';
import { IframeClickInterceptor } from './IframeClickInterceptor';
import {
  createSharedWindowState,
  type SharedWindowState,
} from './sharedWindowState';
import { sortDictionariesByLocale } from './sortDictionariesByLocale';
import { UrlStateManager } from './UrlStateManager';

export type DictionaryContent = Record<LocalDictionaryId, Dictionary>;

/** Delay between two editor pings checking the client still answers. */
export const CLIENT_HEARTBEAT_INTERVAL_MS = 3_000;

/**
 * Silence after which the client counts as disconnected (e.g. its dev server
 * restarted). Pings go on, so it is activated again as soon as it answers.
 */
export const CLIENT_HEARTBEAT_TIMEOUT_MS = 10_000;

/** Sent by the client with `INTLAYER_CLIENT_READY`. */
export type ClientReadyPayload = {
  /** Whether the editor already activated this client. */
  isActivated: boolean;
};

/**
 * Clients older than the heartbeat announce themselves without payload.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Older clients still connect, so
 * that the editor can ask to upgrade them.
 */
const isClientReadyPayload = (data: unknown): data is ClientReadyPayload =>
  typeof data === 'object' &&
  data !== null &&
  typeof (data as ClientReadyPayload).isActivated === 'boolean';

type EditorConfig = Pick<IntlayerConfig, 'editor'> &
  Partial<Pick<IntlayerConfig, 'auth' | 'studio' | 'internationalization'>>;

const sharedEditedContent =
  createSharedWindowState<DictionaryContent>('edited_content');
const sharedFocusedContent = createSharedWindowState<FileContent | null>(
  'focused_content'
);

export type FileContent = {
  dictionaryKey: string;
  dictionaryLocalId?: LocalDictionaryId;
  keyPath?: KeyPath[];
};

export type EditorStateManagerConfig = {
  /** 'client' = the app running inside the iframe; 'editor' = the editor wrapping the app */
  mode: 'editor' | 'client';
  /** Cross-frame messaging configuration */
  messenger: MessengerConfig;
  /** Optional initial Intlayer configuration to broadcast */
  configuration?: EditorConfig;
  /**
   * Loads the declarations of each dictionary key, sent to the editor. By
   * default, they come from the entry the bundler aliases.
   */
  loadDictionaries?: LoadDictionaries;
};

/** Loads the declarations of each dictionary key, before they are merged. */
export type LoadDictionaries = () => Promise<Record<string, Dictionary[]>>;

/** Dictionaries of the entry the bundler configuration aliases. */
const loadBundledDictionaries: LoadDictionaries = async () => {
  const { getUnmergedDictionaries } = await import('@intlayer/entry/unmerged');

  return getUnmergedDictionaries();
};

/**
 * EditorStateManager is the single entry point for all Intlayer editor state.
 * It is framework-agnostic: instantiate one instance at the root of the application
 * and subscribe to its EventTarget-based events from any framework adapter.
 *
 * Replaces all context providers, hooks and store files across React, Preact,
 * Solid, Svelte, and Vue integrations.
 */
export class EditorStateManager {
  readonly messenger: CrossFrameMessenger;
  readonly editorEnabled: CrossFrameStateManager<boolean>;
  readonly focusedContent: CrossFrameStateManager<FileContent | null>;
  readonly localeDictionaries: CrossFrameStateManager<DictionaryContent>;
  readonly editedContent: CrossFrameStateManager<DictionaryContent>;
  readonly configuration: CrossFrameStateManager<EditorConfig>;
  readonly currentLocale: CrossFrameStateManager<Locale | undefined>;
  readonly displayedDictionaryKeys: CrossFrameStateManager<string[]>;

  private readonly _urlManager: UrlStateManager;
  private readonly _iframeInterceptor: IframeClickInterceptor;
  private readonly _mode: 'editor' | 'client';
  private readonly _configuration: EditorConfig | undefined;
  private readonly _getDictionaries: LoadDictionaries;

  // Client-mode handshake subscribers
  private _unsubAreYouThere: (() => void) | null = null;
  private _unsubActivate: (() => void) | null = null;
  // Editor-mode handshake subscriber
  private _unsubClientReady: (() => void) | null = null;
  private _clientHeartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private _lastClientReadyAt = 0;

  // Client-mode displayed-keys tracking
  private _displayedKeysObserver: MutationObserver | null = null;
  private _displayedKeysTimer: ReturnType<typeof setTimeout> | null = null;
  private _displayedKeysListeners: Array<[string, EventListener]> = [];
  private _unsubDisplayedKeysGet: (() => void) | null = null;

  // Sync with the other managers of this window
  private _stopSharedStateSyncs: Array<() => void> = [];

  constructor(config: EditorStateManagerConfig) {
    this._mode = config.mode;
    this._configuration = config.configuration;
    this._getDictionaries = config.loadDictionaries ?? loadBundledDictionaries;

    this.messenger = new CrossFrameMessenger(config.messenger);

    this.editorEnabled = new CrossFrameStateManager<boolean>(
      MessageKey.INTLAYER_EDITOR_ENABLED,
      this.messenger,
      { emit: false, receive: true, initialValue: false }
    );

    this.focusedContent = new CrossFrameStateManager<FileContent | null>(
      MessageKey.INTLAYER_FOCUSED_CONTENT_CHANGED,
      this.messenger,
      { emit: true, receive: true, initialValue: null }
    );

    this.localeDictionaries = new CrossFrameStateManager<DictionaryContent>(
      MessageKey.INTLAYER_LOCALE_DICTIONARIES_CHANGED,
      this.messenger
    );

    this.editedContent = new CrossFrameStateManager<DictionaryContent>(
      MessageKey.INTLAYER_EDITED_CONTENT_CHANGED,
      this.messenger
    );

    this.configuration = new CrossFrameStateManager<EditorConfig>(
      MessageKey.INTLAYER_CONFIGURATION,
      this.messenger,
      {
        emit: true,
        receive: false,
        ...(config.configuration ? { initialValue: config.configuration } : {}),
      }
    );

    // Client emits its locale to the editor; editor receives it.
    this.currentLocale = new CrossFrameStateManager<Locale | undefined>(
      MessageKey.INTLAYER_CURRENT_LOCALE,
      this.messenger,
      {
        emit: config.mode === 'client',
        receive: config.mode === 'editor',
      }
    );

    // Client emits displayed dictionary keys; editor receives them.
    this.displayedDictionaryKeys = new CrossFrameStateManager<string[]>(
      MessageKey.INTLAYER_DISPLAYED_DICTIONARY_KEYS,
      this.messenger,
      {
        emit: config.mode === 'client',
        receive: config.mode === 'editor',
        initialValue: config.mode === 'client' ? [] : undefined,
      }
    );

    this._urlManager = new UrlStateManager(this.messenger);
    this._iframeInterceptor = new IframeClickInterceptor(this.messenger);
  }

  start(): void {
    this.messenger.start();
    this.editorEnabled.start();
    this.focusedContent.start();
    this.localeDictionaries.start();
    this.editedContent.start();
    this.configuration.start();
    this.currentLocale.start();
    this.displayedDictionaryKeys.start();
    this._stopSharedStateSyncs = [
      this._syncWithSharedState(
        this.editedContent,
        sharedEditedContent,
        // An empty record carries no edit worth broadcasting to the client
        (content) => Object.keys(content).length > 0
      ),
      this._syncWithSharedState(this.focusedContent, sharedFocusedContent),
    ];

    if (this._mode === 'client') {
      this._urlManager.start();
      this._iframeInterceptor.startInterceptor();
      this._loadDictionaries();
      this._startDisplayedDictionariesTracking();
      // Request current edited content from the editor
      this.messenger.send(`${MessageKey.INTLAYER_EDITED_CONTENT_CHANGED}/get`);
      // Activation handshake: only participate if editor.enabled !== false
      if (this._configuration?.editor?.enabled !== false) {
        this._setupActivationHandshake();
      }
    } else {
      this._iframeInterceptor.startMerger();
      this._setupEditorHandshake();
    }
  }

  stop(): void {
    this._unsubAreYouThere?.();
    this._unsubActivate?.();
    this._unsubClientReady?.();
    this._unsubAreYouThere = null;
    this._unsubActivate = null;
    this._unsubClientReady = null;
    this._stopClientHeartbeat();
    this.messenger.stop();
    this.editorEnabled.stop();
    this.focusedContent.stop();
    this.localeDictionaries.stop();
    this.editedContent.stop();
    this.configuration.stop();
    this.currentLocale.stop();
    this.displayedDictionaryKeys.stop();
    this._stopDisplayedDictionariesTracking();
    for (const stopSync of this._stopSharedStateSyncs) stopSync();
    this._stopSharedStateSyncs = [];
    this._urlManager.stop();
    this._iframeInterceptor.stopInterceptor();
    this._iframeInterceptor.stopMerger();
  }

  // ─── Handshake helpers ───────────────────────────────────────────────────────

  /**
   * EDITOR mode: re-send ARE_YOU_THERE to attempt re-connection with the client.
   * Call this when the user clicks "Enable Editor" or when the iframe reloads.
   */
  pingClient(): void {
    if (this._mode !== 'editor') return;

    this.messenger.send(MessageKey.INTLAYER_ARE_YOU_THERE);
    // Clients older than v8.9.4 have no handshake and wait for this instead
    this.messenger.send(`${MessageKey.INTLAYER_EDITOR_ENABLED}/post`, true);
  }

  // ─── Locale helpers ─────────────────────────────────────────────────────────

  /**
   * EDITOR mode: asks the client to switch locale. Covers applications whose
   * locale is held in memory or storage only (no locale segment in the URL).
   */
  requestLocaleChange(locale: Locale): void {
    if (this._mode !== 'editor') return;

    this.messenger.send(MessageKey.INTLAYER_LOCALE_CHANGE_REQUESTED, locale);
  }

  /**
   * CLIENT mode: subscribes to the locale changes requested by the editor.
   * Returns an unsubscribe function.
   */
  onLocaleChangeRequested(handler: (locale: Locale) => void): () => void {
    if (this._mode !== 'client') return () => {};

    return this.messenger.subscribe<Locale>(
      MessageKey.INTLAYER_LOCALE_CHANGE_REQUESTED,
      handler
    );
  }

  // ─── Focus helpers ──────────────────────────────────────────────────────────

  setFocusedContentKeyPath(keyPath: KeyPath[]): void {
    const prev = this.focusedContent.value;

    if (!prev) return;

    this.focusedContent.set({ ...prev, keyPath });
  }

  // ─── Dictionary record helpers ───────────────────────────────────────────

  setLocaleDictionary(dictionary: Dictionary): void {
    if (!dictionary.localId) return;
    const current = this.localeDictionaries.value ?? {};

    this.localeDictionaries.set({
      ...current,
      [dictionary.localId as LocalDictionaryId]: dictionary,
    });
  }

  // ─── Edited content helpers ───────────────────────────────────────────────

  setEditedDictionary(newDict: Dictionary): void {
    if (!newDict.localId) {
      console.error('setEditedDictionary: missing localId', newDict);
      return;
    }
    const current = this.editedContent.value ?? {};

    this.editedContent.set({
      ...current,
      [newDict.localId as LocalDictionaryId]: newDict,
    });
  }

  setEditedContent(
    localDictionaryId: LocalDictionaryId,
    newValue: Dictionary['content']
  ): void {
    const current = this.editedContent.value ?? {};

    this.editedContent.set({
      ...current,
      [localDictionaryId]: {
        ...current[localDictionaryId],
        content: newValue,
      },
    });
  }

  addContent(
    localDictionaryId: LocalDictionaryId,
    newValue: ContentNode,
    keyPath: KeyPath[] = [],
    overwrite = true
  ): void {
    const current = this.editedContent.value ?? {};
    const localeDicts = this.localeDictionaries.value ?? {};

    const originalContent = localeDicts[localDictionaryId]?.content;
    const currentContent = structuredClone(
      current[localDictionaryId]?.content ?? originalContent
    );

    let newKeyPath = keyPath;
    if (!overwrite) {
      let index = 0;

      const otherKeyPath = keyPath.slice(0, -1);
      const lastKeyPath = keyPath[keyPath.length - 1]!;

      let finalKey = lastKeyPath.key;

      while (
        typeof getContentNodeByKeyPath(currentContent, newKeyPath) !==
        'undefined'
      ) {
        index++;
        finalKey =
          index === 0 ? lastKeyPath.key : `${lastKeyPath.key} (${index})`;
        newKeyPath = [
          ...otherKeyPath,
          { ...lastKeyPath, key: finalKey } as KeyPath,
        ];
      }
    }

    const updatedContent = editDictionaryByKeyPath(
      currentContent,
      newKeyPath,
      newValue
    );

    this.editedContent.set({
      ...current,
      [localDictionaryId]: {
        ...current[localDictionaryId],
        content: updatedContent as Dictionary['content'],
      },
    });
  }

  renameContent(
    localDictionaryId: LocalDictionaryId,
    newKey: KeyPath['key'],
    keyPath: KeyPath[] = []
  ): void {
    const current = this.editedContent.value ?? {};
    const localeDicts = this.localeDictionaries.value ?? {};
    const originalContent = localeDicts[localDictionaryId]?.content;
    const currentContent = structuredClone(
      current[localDictionaryId]?.content ?? originalContent
    );
    const updated = renameContentNodeByKeyPath(currentContent, newKey, keyPath);

    this.editedContent.set({
      ...current,
      [localDictionaryId]: {
        ...current[localDictionaryId],
        content: updated as Dictionary['content'],
      },
    });
  }

  removeContent(
    localDictionaryId: LocalDictionaryId,
    keyPath: KeyPath[]
  ): void {
    const current = this.editedContent.value ?? {};
    const localeDicts = this.localeDictionaries.value ?? {};
    const originalContent = localeDicts[localDictionaryId]?.content;
    const currentContent = structuredClone(
      current[localDictionaryId]?.content ?? originalContent
    );
    const initialContent = getContentNodeByKeyPath(originalContent, keyPath);
    const restored = editDictionaryByKeyPath(
      currentContent,
      keyPath,
      initialContent
    );

    this.editedContent.set({
      ...current,
      [localDictionaryId]: {
        ...current[localDictionaryId],
        content: restored as Dictionary['content'],
      },
    });
  }

  restoreContent(localDictionaryId: LocalDictionaryId): void {
    const { [localDictionaryId]: _restored, ...remainingContent } =
      this.editedContent.value ?? {};

    this.editedContent.set(remainingContent);
  }

  getContentValue(
    localDictionaryIdOrKey: LocalDictionaryId | string,
    keyPath: KeyPath[]
  ): ContentNode | undefined {
    const edited = this.editedContent.value;
    if (!edited) return undefined;

    const filteredKeyPath = keyPath.filter(
      (key) => key.type !== NodeTypes.TRANSLATION
    );

    // Only use edited content entries whose localId is known to this client.
    // This prevents stale edits from other apps (different framework demos) from
    // being applied when the editor sends back its stored editedContent.
    const localeDicts = this.localeDictionaries.value;

    const isDictionaryId =
      localDictionaryIdOrKey.includes(':local:') ||
      localDictionaryIdOrKey.includes(':remote:');

    if (isDictionaryId) {
      // If localeDictionaries is loaded, verify this localId belongs to us
      if (localeDicts && !(localDictionaryIdOrKey in localeDicts)) {
        return undefined;
      }
      const content =
        edited[localDictionaryIdOrKey as LocalDictionaryId]?.content ?? {};

      return getContentNodeByKeyPath(
        content,
        filteredKeyPath,
        this.currentLocale.value
      );
    }

    const matchingIds = Object.keys(edited).filter(
      (key) =>
        key.startsWith(`${localDictionaryIdOrKey}:`) &&
        // If localeDictionaries is loaded, only include known localIds
        (!localeDicts || key in localeDicts)
    );

    const currentLocale = this.currentLocale.value;
    const getNode = (content: ContentNode = {} as ContentNode) =>
      getContentNodeByKeyPath(content, filteredKeyPath, currentLocale);
    const matchingDictionaries = sortDictionariesByLocale(
      matchingIds.map((localId) => ({
        content: edited[localId as LocalDictionaryId]?.content,
        // An edit may hold the content only
        locale: (localeDicts ?? edited)[localId as LocalDictionaryId]?.locale,
      })),
      currentLocale
    );
    // Another locale is displayed only where the current one has no content
    const hasOwnContent = () =>
      Object.values(localeDicts ?? {}).some(
        ({ key, locale, content }) =>
          key === localDictionaryIdOrKey &&
          locale === currentLocale &&
          Boolean(getNode(content))
      );

    for (const { content, locale } of matchingDictionaries) {
      const node = getNode(content);

      if (!node) continue;

      const isOtherLocale = locale && currentLocale && locale !== currentLocale;

      return isOtherLocale && hasOwnContent() ? undefined : node;
    }

    return undefined;
  }

  // ─── Shared window state sync ───────────────────────────────────────────

  /**
   * Mirrors a state with the managers of the same window, seeding it with the
   * shared value when there is one. Returns a function stopping the sync.
   */
  private _syncWithSharedState<T>(
    state: CrossFrameStateManager<T>,
    sharedState: SharedWindowState<T>,
    shouldSeed: (sharedValue: T) => boolean = () => true
  ): () => void {
    // Guards against echoing back a value received from the shared state
    let isApplyingSharedValue = false;

    const applySharedValue = (value: T) => {
      isApplyingSharedValue = true;
      state.set(value);
      isApplyingSharedValue = false;
    };

    const publishLocalChange = (event: Event) => {
      if (isApplyingSharedValue) return;
      sharedState.set(
        (event as CustomEvent<T>).detail,
        this.messenger.senderId
      );
    };

    state.addEventListener('change', publishLocalChange);

    const unsubscribeShared = sharedState.subscribe((value, sourceId) => {
      if (sourceId !== this.messenger.senderId) applySharedValue(value);
    });

    const sharedValue = sharedState.get();
    if (sharedValue !== undefined && shouldSeed(sharedValue)) {
      applySharedValue(sharedValue);
    }

    return () => {
      state.removeEventListener('change', publishLocalChange);
      unsubscribeShared();
    };
  }

  // ─── Displayed dictionaries tracking (client mode only) ──────────────────

  private _scanDisplayedDictionaryKeys(): void {
    if (typeof document === 'undefined') return;
    const elements = document.querySelectorAll(
      'intlayer-content-selector-wrapper[dictionary-key]'
    );
    const keys = Array.from(
      new Set(
        Array.from(elements)
          .map((el) => el.getAttribute('dictionary-key') ?? '')
          .filter(Boolean)
      )
    );
    this.displayedDictionaryKeys.set(keys);
  }

  private _startDisplayedDictionariesTracking(): void {
    if (
      typeof document === 'undefined' ||
      typeof MutationObserver === 'undefined'
    )
      return;

    const schedule = () => {
      if (this._displayedKeysTimer) clearTimeout(this._displayedKeysTimer);
      this._displayedKeysTimer = setTimeout(
        () => this._scanDisplayedDictionaryKeys(),
        100
      );
    };

    this._displayedKeysObserver = new MutationObserver(schedule);
    this._displayedKeysObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    for (const evt of ['locationchange', 'popstate'] as const) {
      const listener = schedule as EventListener;
      window.addEventListener(evt, listener);
      this._displayedKeysListeners.push([evt, listener]);
    }

    this._unsubDisplayedKeysGet = this.messenger.subscribe(
      `${MessageKey.INTLAYER_DISPLAYED_DICTIONARY_KEYS}/get`,
      () => {
        this._scanDisplayedDictionaryKeys();
      }
    );

    this._scanDisplayedDictionaryKeys();
  }

  private _stopDisplayedDictionariesTracking(): void {
    this._displayedKeysObserver?.disconnect();
    this._displayedKeysObserver = null;
    if (this._displayedKeysTimer) {
      clearTimeout(this._displayedKeysTimer);
      this._displayedKeysTimer = null;
    }
    for (const [evt, listener] of this._displayedKeysListeners) {
      window.removeEventListener(evt, listener);
    }
    this._displayedKeysListeners = [];
    this._unsubDisplayedKeysGet?.();
    this._unsubDisplayedKeysGet = null;
  }

  // ─── Handshake helpers ───────────────────────────────────────────────────────

  /**
   * EDITOR mode: listen for CLIENT_READY and respond with EDITOR_ACTIVATE.
   * Also pings the client immediately in case it loaded before the editor.
   */
  private _setupEditorHandshake(): void {
    // When the client announces it is ready, activate it
    this._unsubClientReady = this.messenger.subscribe(
      MessageKey.INTLAYER_CLIENT_READY,
      (data) => {
        if (!isClientReadyPayload(data)) {
          // Legacy client: activated on every answer, so no heartbeat
          this.editorEnabled.set(true);
          this.messenger.send(MessageKey.INTLAYER_EDITOR_ACTIVATE);
          return;
        }

        // A client answering a ping of this editor needs no new broadcast; a
        // re-created editor (e.g. reloaded module) needs the client data again
        const isConnected = data.isActivated && this.editorEnabled.value;

        this._lastClientReadyAt = Date.now();
        this._startClientHeartbeat();
        this.editorEnabled.set(true);

        if (!isConnected) {
          this.messenger.send(MessageKey.INTLAYER_EDITOR_ACTIVATE);
        }
      }
    );

    // Ping any already-running client (covers editor-opens-after-client scenario)
    this.messenger.send(MessageKey.INTLAYER_ARE_YOU_THERE);
  }

  /**
   * EDITOR mode: keeps pinging the client. A client that stopped answering
   * (dev server restart, reloaded frame, re-evaluated client module) is marked
   * disconnected, then activated again on its next answer.
   */
  private _startClientHeartbeat(): void {
    if (this._clientHeartbeatTimer) return;

    this._clientHeartbeatTimer = setInterval(() => {
      const isClientSilent =
        Date.now() - this._lastClientReadyAt > CLIENT_HEARTBEAT_TIMEOUT_MS;

      if (this.editorEnabled.value && isClientSilent) {
        this.editorEnabled.set(false);
      }

      this.messenger.send(MessageKey.INTLAYER_ARE_YOU_THERE);
    }, CLIENT_HEARTBEAT_INTERVAL_MS);
  }

  private _stopClientHeartbeat(): void {
    if (this._clientHeartbeatTimer) clearInterval(this._clientHeartbeatTimer);
    this._clientHeartbeatTimer = null;
  }

  private _setupActivationHandshake(): void {
    const announceReady = () =>
      this.messenger.send(MessageKey.INTLAYER_CLIENT_READY, {
        isActivated: this.editorEnabled.value === true,
      } satisfies ClientReadyPayload);

    // Announce to the editor that the client is ready
    announceReady();

    // Respond to "are you there?" pings from the editor
    this._unsubAreYouThere = this.messenger.subscribe(
      MessageKey.INTLAYER_ARE_YOU_THERE,
      announceReady
    );

    // When the editor activates us, enable the selector and broadcast state
    this._unsubActivate = this.messenger.subscribe(
      MessageKey.INTLAYER_EDITOR_ACTIVATE,
      () => {
        this.editorEnabled.set(true);
        this._scanDisplayedDictionaryKeys();
        this._broadcastData();
      }
    );
  }

  private _broadcastData(): void {
    const configVal = this.configuration.value;

    if (configVal) {
      this.messenger.send(
        `${MessageKey.INTLAYER_CONFIGURATION}/post`,
        configVal
      );
    }
    const localeVal = this.currentLocale.value;

    if (localeVal) {
      this.messenger.send(
        `${MessageKey.INTLAYER_CURRENT_LOCALE}/post`,
        localeVal
      );
    }
    const dicts = this.localeDictionaries.value;

    if (dicts) {
      this.messenger.send(
        `${MessageKey.INTLAYER_LOCALE_DICTIONARIES_CHANGED}/post`,
        dicts
      );
    }
    const displayedKeys = this.displayedDictionaryKeys.value;

    if (displayedKeys) {
      this.messenger.send(
        `${MessageKey.INTLAYER_DISPLAYED_DICTIONARY_KEYS}/post`,
        displayedKeys
      );
    }
  }

  private async _loadDictionaries(): Promise<void> {
    try {
      const unmergedDictionaries = await this._getDictionaries();
      const dictionariesList = Object.fromEntries(
        Object.values(unmergedDictionaries)
          .flat()
          .map((dictionary) => [dictionary.localId, dictionary])
      ) as DictionaryContent;

      this.localeDictionaries.set(dictionariesList);

      // If the editor already activated us before dictionaries finished loading,
      // re-broadcast now so the editor receives the dictionaries.
      if (this.editorEnabled.value) {
        this._broadcastData();
      }
    } catch (e) {
      // Dynamic entry not available (expected in editor mode or when not configured)
      console.warn('[intlayer] Failed to load unmerged dictionaries:', e);
    }
  }
}
